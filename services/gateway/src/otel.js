import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';

export async function startTelemetry() {
  const serviceName = process.env.SERVICE_NAME || 'gateway';
  const otlp = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://jaeger:4318/v1/traces';
  const sdk = new NodeSDK({
    resource: new Resource({ [SemanticResourceAttributes.SERVICE_NAME]: serviceName }),
    traceExporter: new OTLPTraceExporter({ url: otlp }),
    instrumentations: [getNodeAutoInstrumentations()]
  });
  console.log(`[otel] initializing for ${serviceName} → ${otlp}`);
  await sdk.start();
  console.log(`[otel] started for ${serviceName}`);
}
