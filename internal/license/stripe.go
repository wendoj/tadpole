package license

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

const signatureTolerance = 5 * time.Minute

var ErrBadSignature = errors.New("invalid Stripe signature")

func VerifySignature(payload []byte, header, secret string, now time.Time) error {
	var timestamp string
	var signatures []string
	for _, part := range strings.Split(header, ",") {
		k, v, ok := strings.Cut(strings.TrimSpace(part), "=")
		if !ok {
			continue
		}
		switch k {
		case "t":
			timestamp = v
		case "v1":
			signatures = append(signatures, v)
		}
	}
	ts, err := strconv.ParseInt(timestamp, 10, 64)
	if err != nil || len(signatures) == 0 {
		return ErrBadSignature
	}
	if d := now.Sub(time.Unix(ts, 0)); d > signatureTolerance || d < -signatureTolerance {
		return fmt.Errorf("%w: timestamp outside tolerance", ErrBadSignature)
	}
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(timestamp + "."))
	mac.Write(payload)
	want := mac.Sum(nil)
	for _, sig := range signatures {
		got, err := hex.DecodeString(sig)
		if err == nil && hmac.Equal(got, want) {
			return nil
		}
	}
	return ErrBadSignature
}

type Stripe struct {
	SecretKey string
	BaseURL   string
	HTTP      *http.Client
}

type CheckoutSession struct {
	ID  string `json:"id"`
	URL string `json:"url"`
}

func (s Stripe) CreateCheckout(ctx context.Context, tier Tier, successURL, cancelURL string) (CheckoutSession, error) {
	form := url.Values{
		"mode":                                          {"payment"},
		"line_items[0][quantity]":                       {"1"},
		"line_items[0][price_data][currency]":           {strings.ToLower(tier.Currency)},
		"line_items[0][price_data][unit_amount]":        {strconv.FormatInt(tier.PriceMinor, 10)},
		"line_items[0][price_data][product_data][name]": {"tadpole feed, lifetime license"},
		"success_url":                                   {successURL},
		"cancel_url":                                    {cancelURL},
		"customer_creation":                             {"always"},
		"metadata[price]":                               {strconv.FormatInt(tier.PriceMinor, 10)},
		"metadata[product]":                             {checkoutProduct},
		"allow_promotion_codes":                         {"false"},
	}
	base := s.BaseURL
	if base == "" {
		base = "https://api.stripe.com"
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, base+"/v1/checkout/sessions", strings.NewReader(form.Encode()))
	if err != nil {
		return CheckoutSession{}, err
	}
	req.Header.Set("Authorization", "Bearer "+s.SecretKey)
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	client := s.HTTP
	if client == nil {
		client = &http.Client{Timeout: 15 * time.Second}
	}
	res, err := client.Do(req)
	if err != nil {
		return CheckoutSession{}, err
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if res.StatusCode != http.StatusOK {
		return CheckoutSession{}, fmt.Errorf("stripe answered HTTP %d", res.StatusCode)
	}
	var session CheckoutSession
	err = json.Unmarshal(body, &session)
	return session, err
}

type Event struct {
	ID   string `json:"id"`
	Type string `json:"type"`
	Data struct {
		Object json.RawMessage `json:"object"`
	} `json:"data"`
}

const checkoutProduct = "tadpole"

type checkoutCompleted struct {
	ID              string            `json:"id"`
	Metadata        map[string]string `json:"metadata"`
	PaymentStatus   string            `json:"payment_status"`
	AmountTotal     int64             `json:"amount_total"`
	Currency        string            `json:"currency"`
	PaymentIntent   string            `json:"payment_intent"`
	CustomerDetails struct {
		Email string `json:"email"`
	} `json:"customer_details"`
}

type chargeRefunded struct {
	PaymentIntent string `json:"payment_intent"`
	Refunded      bool   `json:"refunded"`
}

type dispute struct {
	PaymentIntent string `json:"payment_intent"`
	Status        string `json:"status"`
}
