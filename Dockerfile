FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY internal ./internal
COPY seeds ./seeds
ARG VERSION=dev
RUN mkdir /data && CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -X main.version=${VERSION}" -o /out/tadpole ./cmd/tadpole

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/tadpole /tadpole
COPY --from=build --chown=65532:65532 /data /data
EXPOSE 8081
USER nonroot:nonroot
ENV TADPOLE_HOME=/data
VOLUME /data
ENTRYPOINT ["/tadpole"]
CMD ["serve"]
