// Package metrics holds the crawler's Prometheus collectors (spec §5.2).
package metrics

import "github.com/prometheus/client_golang/prometheus"

type Metrics struct {
	Registry      *prometheus.Registry
	Requests      *prometheus.CounterVec
	CrawlDuration *prometheus.HistogramVec
	JobsUpserted  *prometheus.CounterVec
	JobsUnlocated prometheus.Counter
}

func New() *Metrics {
	m := &Metrics{
		Registry: prometheus.NewRegistry(),
		Requests: prometheus.NewCounterVec(prometheus.CounterOpts{
			Name: "crawl_requests_total", Help: "Company crawls by ATS and result status.",
		}, []string{"ats", "status"}),
		CrawlDuration: prometheus.NewHistogramVec(prometheus.HistogramOpts{
			Name: "crawl_duration_seconds", Help: "Time to crawl one company.",
			Buckets: prometheus.ExponentialBuckets(0.05, 2, 10),
		}, []string{"ats"}),
		JobsUpserted: prometheus.NewCounterVec(prometheus.CounterOpts{
			Name: "jobs_upserted_total", Help: "Jobs written, by whether they were new or updated.",
		}, []string{"kind"}),
		JobsUnlocated: prometheus.NewCounter(prometheus.CounterOpts{
			Name: "jobs_unlocated_total", Help: "Jobs whose location matched no gazetteer entry.",
		}),
	}
	m.Registry.MustRegister(m.Requests, m.CrawlDuration, m.JobsUpserted, m.JobsUnlocated,
		prometheus.NewGoCollector(), prometheus.NewProcessCollector(prometheus.ProcessCollectorOpts{}))
	return m
}
