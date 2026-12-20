"use client";
import ServiceDetail from "@/components/ServiceDetail";
import { useLanguage } from "@/contexts/LanguageContext";

export default function PowerUpgradePage() {
  const { t } = useLanguage();
  
  return (
    <ServiceDetail title={t('powerUpgradeTitle')} image="/images/curated/goodwood-action.jpeg">
      <p>{t('powerUpgradeDesc1')}</p>
      <p>{t('powerUpgradeDesc2')}</p>
      <p>{t('powerUpgradeDesc3')}</p>
    </ServiceDetail>
  );
}
