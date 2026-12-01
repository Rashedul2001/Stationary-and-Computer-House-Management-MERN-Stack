import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  FaArrowRight,
  FaBoxes,
  FaClock,
  FaGraduationCap,
  FaLaptopCode,
  FaMapMarkerAlt,
  FaMoneyBillWave,
} from 'react-icons/fa';
import { apiClient } from '@/lib/apiClient';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useCurrency } from '@/hooks/useCurrency';
import { pickBilingual } from '@/utils/bilingual';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function LandingPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { formatBDT } = useCurrency();
  const { data: settings } = useSiteSettings();

  const { data: services = [] } = useQuery({
    queryKey: ['public-services', 'landing'],
    queryFn: () => apiClient.get('/api/public/services'),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['public-products', 'landing'],
    queryFn: () => apiClient.get('/api/public/products'),
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['public-courses', 'landing'],
    queryFn: () => apiClient.get('/api/public/courses'),
  });

  const storeName = pickBilingual(settings?.storeName, lang, 'Laksam IT Knowledge & Paper House');
  const heroTitle = pickBilingual(
    settings?.heroTitle,
    lang,
    'Your Trusted Partner for Stationery, IT Hardware, Digital Services & Training'
  );
  const heroSubtitle = pickBilingual(
    settings?.heroSubtitle,
    lang,
    'Dealer & Wholesaler of quality paper, office supplies, routers, CCTV systems, online applications, printing & practical computer courses.'
  );
  const targetHeroUrl = settings ? settings.heroImageUrl || '/images/hero-default.jpeg' : null;
  const [activeHeroUrl, setActiveHeroUrl] = useState(targetHeroUrl);
  const [loadedHeroUrl, setLoadedHeroUrl] = useState(null);
  const heroImgRef = useRef(null);

  useEffect(() => {
    if (!targetHeroUrl) return;
    if (!activeHeroUrl) {
      setActiveHeroUrl(targetHeroUrl);
      return;
    }
    if (targetHeroUrl === activeHeroUrl) return;

    let cancelled = false;
    const preload = new Image();
    preload.onload = () => {
      if (!cancelled) {
        setActiveHeroUrl(targetHeroUrl);
        setLoadedHeroUrl(targetHeroUrl);
      }
    };
    preload.onerror = () => {
      if (!cancelled) {
        setActiveHeroUrl('/images/hero-default.jpeg');
      }
    };
    preload.src = targetHeroUrl;
    return () => {
      cancelled = true;
    };
  }, [targetHeroUrl, activeHeroUrl]);

  useLayoutEffect(() => {
    const img = heroImgRef.current;
    if (img && activeHeroUrl && img.complete && img.naturalWidth > 0) {
      setLoadedHeroUrl(activeHeroUrl);
    }
  }, [activeHeroUrl]);

  const isHeroImageVisible = Boolean(activeHeroUrl && loadedHeroUrl === activeHeroUrl);
  const openingHours = pickBilingual(settings?.openingHours, lang, 'Sat – Thu: 9:00 AM – 9:00 PM');
  const address = pickBilingual(settings?.address, lang, 'Laksam Upazila Gate, Laksam, Cumilla');
  const categories = settings?.productCategories || [];
  const categoryMap = Object.fromEntries(categories.map((c) => [c.slug, pickBilingual(c.name, lang)]));

  return (
    <div className="space-y-12 pb-6">
      {/* Hero Section (single hero image) */}
      <section className="border-b border-border bg-gradient-to-br from-card via-background to-secondary/40">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="space-y-5 lg:col-span-6 min-w-0">
            <Badge variant="secondary" className="max-w-full px-3 py-1 text-xs font-semibold whitespace-normal">
              {storeName}
            </Badge>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
              {heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{heroSubtitle}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild>
                <Link to="/products">
                  <FaBoxes className="h-4 w-4" />
                  <span>{t('landing.exploreProducts')}</span>
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/services">
                  <FaLaptopCode className="h-4 w-4" />
                  <span>{t('landing.exploreServices')}</span>
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to="/courses">
                  <FaGraduationCap className="h-4 w-4" />
                  <span>{t('landing.exploreCourses')}</span>
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 sm:h-80 lg:h-96 overflow-hidden rounded-xl border border-border bg-muted shadow-lg">
              {!isHeroImageVisible && <div className="absolute inset-0 animate-pulse bg-muted" aria-hidden="true" />}
              {activeHeroUrl && (
                <img
                  ref={heroImgRef}
                  src={activeHeroUrl}
                  alt={storeName}
                  onLoad={() => setLoadedHeroUrl(activeHeroUrl)}
                  onError={() => {
                    if (activeHeroUrl !== '/images/hero-default.jpeg') {
                      setActiveHeroUrl('/images/hero-default.jpeg');
                    }
                  }}
                  className={`h-full w-full object-cover transition-opacity duration-300 ${
                    isHeroImageVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Store Snapshot & Hours Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-3 grid-cols-3 lg:grid-cols-5">

          <Card className="min-w-0 bg-card/80">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex max-[460px]:hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <FaBoxes className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold leading-tight text-foreground">{products.length}</p>
                <p className="text-xs text-muted-foreground truncate">{t('landing.productsCount')}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="min-w-0 bg-card/80">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex max-[460px]:hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <FaLaptopCode className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold leading-tight text-foreground">{services.length}</p>
                <p className="text-xs text-muted-foreground truncate">{t('landing.servicesCount')}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="min-w-0 bg-card/80">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex max-[460px]:hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <FaGraduationCap className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold leading-tight text-foreground">{courses.length}</p>
                <p className="text-xs text-muted-foreground truncate">{t('landing.coursesCount')}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-3 lg:col-span-2  min-w-0 bg-card/80">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex max-[460px]:hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <FaClock className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">{openingHours}</p>
                <p className="text-[11px] text-muted-foreground flex items-center gap-1 truncate mt-0.5">
                  <FaMapMarkerAlt className="h-3 w-3 shrink-0 text-primary" />
                  <span className="truncate">{address}</span>
                </p>
              </div>
            </CardContent>
          </Card>

        </div>
      </section>

      {/* Services Overview Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{t('landing.servicesHeading')}</h2>
            <p className="text-sm text-muted-foreground">{t('landing.servicesSub')}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/services">
              <span>{t('landing.viewAll')}</span>
              <FaArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((srv) => (
            <Card key={srv._id} className="min-w-0 flex flex-col justify-between hover:border-[var(--brand-accent)]">
              <CardHeader className="pb-4 min-w-0">
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <CardTitle className="text-base min-w-0 break-words">{pickBilingual(srv.name, lang)}</CardTitle>
                  <Badge variant="secondary" className="shrink-0 font-semibold">
                    {formatBDT(srv.cost)}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">{pickBilingual(srv.details, lang)}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Goods & Categories Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{t('landing.goodsHeading')}</h2>
            <p className="text-sm text-muted-foreground">{t('landing.goodsSub')}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/products">
              <span>{t('landing.viewAll')}</span>
              <FaArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
              >
                {pickBilingual(cat.name, lang)}
              </Link>
            ))}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 6).map((prod) => (
            <Card key={prod._id} className="min-w-0 flex flex-col justify-between hover:border-[var(--brand-accent)]">
              <CardHeader className="pb-2 min-w-0">
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <CardTitle className="text-base min-w-0 flex-1 truncate">{pickBilingual(prod.name, lang)}</CardTitle>
                  <Badge variant={prod.availableUnits > 0 ? 'success' : 'destructive'} className="shrink-0">
                    {prod.availableUnits} {t('products.units')}
                  </Badge>
                </div>
                {categoryMap[prod.categorySlug] && (
                  <p className="text-[11px] font-medium text-primary truncate">{categoryMap[prod.categorySlug]}</p>
                )}
                <CardDescription className="line-clamp-2">{pickBilingual(prod.details, lang)}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span>
                  {t('products.retailPrice')}: <strong className="text-foreground">{formatBDT(prod.retailPrice)}</strong>
                </span>
                <span className="text-muted-foreground">
                  {t('products.wholesalePrice')}:{' '}
                  <strong className="text-foreground">{formatBDT(prod.wholesalePrice)}</strong>
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Computer Courses Section */}
      {courses.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">{t('landing.coursesHeading')}</h2>
              <p className="text-sm text-muted-foreground">{t('landing.coursesSub')}</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/courses">
                <span>{t('landing.viewAll')}</span>
                <FaArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.slice(0, 6).map((course) => (
              <Card key={course._id} className="min-w-0 flex flex-col justify-between hover:border-[var(--brand-accent)]">
                <CardHeader className="pb-2 min-w-0">
                  <CardTitle className="text-base min-w-0 break-words">{pickBilingual(course.title, lang)}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {pickBilingual(course.description, lang)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <Badge variant="default" className="gap-1.5 text-xs">
                    <FaMoneyBillWave className="h-3 w-3" />
                    <span>{formatBDT(course.totalFee)}</span>
                  </Badge>
                  <Badge variant="secondary" className="gap-1.5 text-xs">
                    <FaClock className="h-3 w-3" />
                    <span>{pickBilingual(course.duration, lang)}</span>
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
