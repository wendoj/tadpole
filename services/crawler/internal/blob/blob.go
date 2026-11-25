// Package blob stores raw crawl payloads: the local filesystem in development
// and tests, Cloudflare R2 in deployed environments. Mirrors @tadpole/storage.
package blob

import (
	"bytes"
	"compress/gzip"
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
)

type Store interface {
	Put(ctx context.Context, key string, body []byte, contentType string) error
}

var keyRe = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9\-_/.]*$`)

func checkKey(key string) error {
	if !keyRe.MatchString(key) || strings.Contains(key, "..") || strings.Contains(key, "//") {
		return fmt.Errorf("invalid blob key %q", key)
	}
	return nil
}

func Gzip(b []byte) ([]byte, error) {
	var buf bytes.Buffer
	w := gzip.NewWriter(&buf)
	if _, err := w.Write(b); err != nil {
		return nil, err
	}
	if err := w.Close(); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

type FS struct{ Root string }

func (f FS) Put(_ context.Context, key string, body []byte, _ string) error {
	if err := checkKey(key); err != nil {
		return err
	}
	p := filepath.Join(f.Root, filepath.FromSlash(key))
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		return err
	}
	return os.WriteFile(p, body, 0o644)
}

type R2 struct {
	client *s3.Client
	bucket string
}

// Endpoint matches r2Endpoint in @tadpole/storage. A bucket created in a jurisdiction
// (EU, FedRAMP) answers only on that jurisdiction's endpoint.
func Endpoint(accountID, jurisdiction string) (string, error) {
	switch jurisdiction {
	case "":
		return "https://" + accountID + ".r2.cloudflarestorage.com", nil
	case "eu", "fedramp":
		return "https://" + accountID + "." + jurisdiction + ".r2.cloudflarestorage.com", nil
	default:
		return "", fmt.Errorf("unknown R2_JURISDICTION %q", jurisdiction)
	}
}

func NewR2(endpoint, accessKeyID, secret, bucket string) *R2 {
	client := s3.New(s3.Options{
		Region:       "auto",
		BaseEndpoint: aws.String(endpoint),
		Credentials:  credentials.NewStaticCredentialsProvider(accessKeyID, secret, ""),
		// R2 rejects some of the SDK's default flexible checksums.
		RequestChecksumCalculation: aws.RequestChecksumCalculationWhenRequired,
	})
	return &R2{client: client, bucket: bucket}
}

func (r *R2) Put(ctx context.Context, key string, body []byte, contentType string) error {
	if err := checkKey(key); err != nil {
		return err
	}
	_, err := r.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket: aws.String(r.bucket), Key: aws.String(key), Body: bytes.NewReader(body), ContentType: aws.String(contentType),
	})
	return err
}

// FromEnv matches blobStoreFromEnv in @tadpole/storage, so every service shares one blob root.
func FromEnv(getenv func(string) string) (Store, error) {
	switch d := getenv("BLOB_DRIVER"); d {
	case "", "fs":
		root := getenv("BLOB_FS_ROOT")
		if root == "" {
			root = ".blobs"
		}
		return FS{Root: resolveRoot(root)}, nil
	case "r2":
		acct, key, secret, bucket := getenv("R2_ACCOUNT_ID"), getenv("R2_ACCESS_KEY_ID"), getenv("R2_SECRET_ACCESS_KEY"), getenv("R2_BUCKET")
		if acct == "" || key == "" || secret == "" || bucket == "" {
			return nil, errors.New("BLOB_DRIVER=r2 needs R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET")
		}
		endpoint, err := Endpoint(acct, getenv("R2_JURISDICTION"))
		if err != nil {
			return nil, err
		}
		return NewR2(endpoint, key, secret, bucket), nil
	default:
		return nil, fmt.Errorf("unknown BLOB_DRIVER %q", d)
	}
}

func resolveRoot(root string) string {
	if filepath.IsAbs(root) {
		return root
	}
	cwd, err := os.Getwd()
	if err != nil {
		return root
	}
	for dir := cwd; ; dir = filepath.Dir(dir) {
		if _, err := os.Stat(filepath.Join(dir, "pnpm-workspace.yaml")); err == nil {
			return filepath.Join(dir, root)
		}
		if filepath.Dir(dir) == dir {
			return filepath.Join(cwd, root)
		}
	}
}
