import { formatRupiah } from '@/lib/format';
import { CircleCheck } from 'lucide-react';

function Badge({ className, children }) {
    return (
        <span className={`inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] uppercase ${className}`}>
            {children}
        </span>
    );
}

export function totalPaid(production) {
    if (production.payments_sum_amount !== undefined && production.payments_sum_amount !== null) {
        return Number(production.payments_sum_amount);
    }
    if (production.payments) return production.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    return 0;
}

export function PaymentBadge({ production }) {
    const paid = totalPaid(production);

    if (paid <= 0) return null;

    return (
        <Badge className="bg-hairline-soft text-ink">
            <CircleCheck className="h-3 w-3" />
            Lunas · {formatRupiah(paid)}
        </Badge>
    );
}

export default function ProductionStatusBadge({ production }) {
    if (production.status === 'cancelled') {
        return <Badge className="bg-error/10 text-error">Dibatalkan</Badge>;
    }

    if (production.status === 'in_progress') {
        return <Badge className="bg-hairline-soft text-body">Sedang Diproses</Badge>;
    }

    return <Badge className="bg-hairline-soft text-ink">Selesai</Badge>;
}
