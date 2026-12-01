import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useReactToPrint } from 'react-to-print';
import { FaPrint, FaSearchPlus } from 'react-icons/fa';
import { apiClient } from '@/lib/apiClient';
import { useAuth } from '@/hooks/useAuth';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useCurrency } from '@/hooks/useCurrency';
import { pickBilingual } from '@/utils/bilingual';
import { formatDhakaDateTime } from '@/utils/formatDate';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ThermalReceipt } from '../pos/ThermalReceipt';

export function PrintInvoiceModal({ open, onOpenChange }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user } = useAuth();
  const { formatBDT } = useCurrency();
  const { data: settings } = useSiteSettings();
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const receiptRef = useRef(null);
  const previewBoxRef = useRef(null);
  const zoomWrapperRef = useRef(null);

  const { data: incomes = [] } = useQuery({
    queryKey: ['pos-incomes', search],
    queryFn: () => apiClient.get(`/api/pos/incomes?search=${encodeURIComponent(search)}&limit=60`),
    enabled: open,
  });

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: `Receipt-${Date.now()}`,
  });

  const toggleId = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleOpenChange = (next) => {
    if (!next) {
      setIsHovering(false);
      setZoomEnabled(false);
    }
    onOpenChange(next);
  };

  const handlePreviewMouseMove = (e) => {
    if (!zoomEnabled || !previewBoxRef.current || !zoomWrapperRef.current) return;
    const box = previewBoxRef.current;
    const boxRect = box.getBoundingClientRect();
    const target = zoomWrapperRef.current;
    const targetWidth = target.offsetWidth || boxRect.width;
    const targetHeight = target.offsetHeight || boxRect.height;

    const cursorX = e.clientX - boxRect.left - box.clientLeft - target.offsetLeft + box.scrollLeft;
    const cursorY = e.clientY - boxRect.top - box.clientTop - target.offsetTop + box.scrollTop;

    const x = Math.min(100, Math.max(0, (cursorX / targetWidth) * 100));
    const y = Math.min(100, Math.max(0, (cursorY / targetHeight) * 100));
    setZoomOrigin({ x, y });
  };

  const selectedTransactions = incomes.filter((tx) => selectedIds.includes(tx._id));
  const previewList = selectedTransactions.length > 0 ? selectedTransactions : incomes.slice(0, 1);
  const isZoomed = zoomEnabled && isHovering;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader className="no-print">
          <DialogTitle>{t('pos.printInvoice')}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left: Multi-select Recent Income Transactions */}
          <div className="no-print space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">{t('pos.selectTransactions')}</p>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-center">
                  {selectedIds.length} {t('pos.selectedCount')}
                </Badge>
                {selectedIds.length > 0 && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setSelectedIds([])}>
                    {t('pos.clearSelection')}
                  </Button>
                )}
              </div>
            </div>

            <Input
              placeholder={t('pos.searchInvoices')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="h-80 overflow-y-auto rounded-lg border border-border bg-muted/40 p-1.5 space-y-1.5">
              {incomes.map((tx) => {
                const checked = selectedIds.includes(tx._id);
                return (
                  <label
                    key={tx._id}
                    className={`flex items-start gap-2.5 rounded-md border p-2.5 text-xs cursor-pointer transition-colors ${
                      checked ? 'border-primary bg-primary/10' : 'border-transparent bg-card hover:bg-secondary'
                    }`}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleId(tx._id)}
                      className="mt-0.5"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold truncate">{pickBilingual(tx.itemTitle, lang)}</span>
                        <span className="font-bold text-primary shrink-0">{formatBDT(tx.finalAmount)}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {tx.invoiceNumber} • {tx.customerName || 'Walk-in'}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDhakaDateTime(tx.transactionDate, lang)}
                        {tx.isDiscounted ? ` • ${t('pos.discountedPrice')}` : ''}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Right: Live 80mm Thermal POS Receipt Preview */}
          <div className="space-y-2">
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">
                {t('pos.invoicePreview')}
              </p>
              <Button
                type="button"
                variant={zoomEnabled ? 'default' : 'outline'}
                size="sm"
                aria-pressed={zoomEnabled}
                onClick={() => {
                  setZoomEnabled((prev) => {
                    if (prev) setIsHovering(false);
                    return !prev;
                  });
                }}
                className="h-7 px-2.5 text-[11px] gap-1.5"
              >
                <FaSearchPlus className="h-3 w-3" />
                <span>{t('pos.hoverZoom')}</span>
              </Button>
            </div>
            <div
              ref={previewBoxRef}
              onMouseEnter={() => zoomEnabled && setIsHovering(true)}
              onMouseMove={handlePreviewMouseMove}
              onMouseLeave={() => setIsHovering(false)}
              className={`relative max-h-96 overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] rounded-lg border border-border bg-muted/30 p-3 ${
                zoomEnabled ? 'cursor-zoom-in' : ''
              }`}
            >
              <div
                ref={zoomWrapperRef}
                style={{
                  transform: isZoomed ? 'scale(1.5)' : 'scale(1)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
                className="mx-auto w-full max-w-[302px] transition-transform duration-150 ease-out will-change-transform"
              >
                <ThermalReceipt
                  ref={receiptRef}
                  transactions={previewList}
                  settings={settings}
                  currentUser={user}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="no-print">
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
            {t('pos.cancelBtn')}
          </Button>
          <Button type="button" onClick={handlePrint} disabled={previewList.length === 0}>
            <FaPrint className="h-4 w-4" />
            <span>{t('pos.printBtn')}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
