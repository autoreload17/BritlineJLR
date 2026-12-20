"use client";
import ServiceDetail from "@/components/ServiceDetail";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AccessoriesPage() {
  const { t } = useLanguage();
  
  return (
    <ServiceDetail title={t('accessoriesTitle')} image="/images/curated/discovery-svx-detail.jpeg">
      <p>{t('accessoriesDesc')}</p>
      <ul className="list-disc list-inside space-y-2 ml-4">
        <li>{t('accessoriesItem1')}</li>
        <li>{t('accessoriesItem2')}</li>
        <li>{t('accessoriesItem3')}</li>
        <li>{t('accessoriesItem4')}</li>
        <li>{t('accessoriesItem5')}</li>
        <li>{t('accessoriesItem6')}</li>
      </ul>
    </ServiceDetail>
  );
}
