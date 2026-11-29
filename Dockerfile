FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY internal ./internal
ARG VERSION=dev
RUN CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -X main.version=${VERSION}" -o /out/tadpole ./cmd/tadpole

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/tadpole /tadpole
EXPOSE 8081
USER nonroot:nonroot
ENTRYPOINT ["/tadpole"]
