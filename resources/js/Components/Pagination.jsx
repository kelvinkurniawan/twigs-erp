import { Link } from '@inertiajs/react';

export default function Pagination({ paginator }) {
    if (!paginator || paginator.last_page <= 1) return null;

    return (
        <div className="flex flex-wrap items-center justify-center gap-1 pt-2">
            {paginator.links.map((link, index) =>
                link.url ? (
                    <Link
                        key={index}
                        href={link.url}
                        preserveState
                        preserveScroll
                        dangerouslySetInnerHTML={{ __html: link.label }}
                        className={`rounded-md px-3 py-1.5 text-[13px] ${
                            link.active ? 'bg-ink text-white' : 'text-body hover:bg-hairline-soft'
                        }`}
                    />
                ) : (
                    <span
                        key={index}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                        className="rounded-md px-3 py-1.5 text-[13px] text-faint"
                    />
                )
            )}
        </div>
    );
}
