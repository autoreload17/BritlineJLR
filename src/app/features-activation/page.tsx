"use client";
import ServiceDetail from "@/components/ServiceDetail";
import { useLanguage } from "@/contexts/LanguageContext";

export default function FeaturesActivationPage() {
  const { t } = useLanguage();
  
  return (
    <ServiceDetail title={t('featuresActivationTitle')} image="/images/services/programming-retrofit-range-rover-interior.webp">
      <p>{t('featuresActivationDesc1')}</p>
      <p>{t('featuresActivationDesc2')}</p>
      <p>{t('featuresActivationDesc3')}</p>
    </ServiceDetail>
  );
}
