export interface MetricItem {
  label: string;
  value: string;
}

export interface Blueprint {
  code: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface PricingTier {
  id: string;
  name: string;
  price: string;
  billingNote: string;
  description: string;
  features: string[];
  buttonLabel: string;
  featured?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}