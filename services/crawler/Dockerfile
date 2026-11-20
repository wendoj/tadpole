# Build from the repo root: docker build -f services/crawler/Dockerfile .
FROM golang:1.27 AS build
WORKDIR /src/services/crawler
COPY services/crawler/go.mod services/crawler/go.sum ./
RUN go mod download
COPY services/crawler/ ./
ARG VERSION=dev
RUN CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -X main.version=${VERSION}" -o /out/crawler ./cmd/crawler

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/crawler /crawler
EXPOSE 8081
USER nonroot:nonroot
ENTRYPOINT ["/crawler"]
