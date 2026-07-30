import Dropdown from "@/Components/Dropdown";
import { formatNumber } from "@/lib/format";
import { Link, usePage } from "@inertiajs/react";
import { useState } from "react";

// ponytail: inline icon paths instead of pulling in an icon library for ~10 glyphs
const icons = {
    home: "M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69zM12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z",
    cart: "M2.25 2.25a.75.75 0 000 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.752 3.752 0 00-2.806 3.63c0 .414.336.75.75.75h15.75a.75.75 0 000-1.5H5.378A2.25 2.25 0 017.5 15h11.218a.75.75 0 00.674-.421l3.5-7.25a.75.75 0 00-.674-1.079H5.85l-.334-1.253a1.875 1.875 0 00-1.812-1.397H2.25zM6 18.75a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM18 18.75a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25z",
    bag: "M7.5 7.5a4.5 4.5 0 119 0v.75h1.575c.945 0 1.73.72 1.818 1.66l1.183 12.667A2.25 2.25 0 0118.833 24H5.167a2.25 2.25 0 01-2.243-2.423L4.107 8.91A1.828 1.828 0 015.925 7.25H7.5V7.5zm1.5.75h6v-.75a3 3 0 10-6 0v.75zM9 10.5a3 3 0 006 0",
    box: "M11.25 4.5a.75.75 0 01.75-.75c.212 0 .397.056.539.148l8.25 4.583a.75.75 0 010 1.313l-8.25 4.583a1.125 1.125 0 01-1.078 0l-8.25-4.583a.75.75 0 010-1.313l8.25-4.583a1.13 1.13 0 01.789-.148zM3.75 11.086v6.914c0 .27.146.518.382.65l7.118 3.955V15.32L3.75 11.086zm9 11.519l7.118-3.955a.75.75 0 00.382-.65v-6.914l-7.5 4.234v7.285z",
    users: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0112.749 0zM15.75 8.25a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM19.5 9.75a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
    truck: "M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-12h-3v8.25m3-8.25h1.5v5.625m-9-5.625H3.375a1.125 1.125 0 00-1.125 1.125v6.75a1.125 1.125 0 001.125 1.125H3.75m9-9H10.5",
    wallet: "M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zM21 10.5h.008v.008H21V10.5zM3 10.5h.008v.008H3V10.5z",
    settings:
        "M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28z",
    card: "M2.25 8.25a2.25 2.25 0 012.25-2.25h15a2.25 2.25 0 012.25 2.25v.75H2.25v-.75zM2.25 10.5h19.5v5.25a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V10.5z",
    exchange:
        "M8.25 4.5l-4.5 4.5h3v6h3v-6h3l-4.5-4.5zM15.75 19.5l4.5-4.5h-3v-6h-3v6h-3l4.5 4.5z",
    scale: "M12 3a.75.75 0 01.75.75V6h4.94l2.31 5.775a.75.75 0 01-.15.803A4.483 4.483 0 0117.25 14.25a4.483 4.483 0 01-2.6-1.672.75.75 0 01-.15-.803L16.81 6.75H12.75v12.5h4.5a.75.75 0 010 1.5h-10.5a.75.75 0 010-1.5h4.5V6.75H6.19l2.31 5.775a.75.75 0 01-.15.803A4.483 4.483 0 016.75 14.25a4.483 4.483 0 01-2.6-1.672.75.75 0 01-.15-.803L6.31 6H11.25V3.75A.75.75 0 0112 3z",
    receipt:
        "M5 3h14v18l-2.5-1.8L14 21l-2.5-1.8L9 21l-2.5-1.8L5 21V3z M7.5 8h9v1.5h-9V8z M7.5 11.5h9V13h-9v-1.5z M7.5 15h6v1.5h-6V15z",
    dots: "M4.5 12a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM13.5 12a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM22.5 12a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z",
    trending:
        "M1.72 5.47a.75.75 0 011.06 0L9 11.69l3.756-3.756a.75.75 0 01.985-.066 12.698 12.698 0 014.575 6.832l.308 1.149 2.277-3.943a.75.75 0 111.299.75l-3.182 5.51a.75.75 0 01-1.025.275l-5.511-3.181a.75.75 0 01.75-1.3l3.943 2.276-.309-1.148a11.194 11.194 0 00-3.985-5.945L9.53 13.28a.75.75 0 01-1.06 0l-6.75-6.75a.75.75 0 010-1.06z",
    tag: "M5.25 2.25a3 3 0 00-3 3v4.318a3 3 0 00.879 2.121l9.58 9.581c.92.92 2.39.92 3.31 0l4.318-4.318a2.25 2.25 0 000-3.182L10.757 3.129A3 3 0 008.636 2.25H5.25zM6.375 7.5a1.125 1.125 0 100-2.25 1.125 1.125 0 000 2.25z",
    bell: "M12 2.25a6.75 6.75 0 00-6.75 6.75c0 3.03-.847 5.26-1.702 6.71-.427.722-.14 1.65.68 1.884.877.25 1.763.444 2.657.581a3.375 3.375 0 006.63 0c.894-.137 1.78-.33 2.657-.581.82-.234 1.107-1.162.68-1.884-.855-1.45-1.702-3.68-1.702-6.71A6.75 6.75 0 0012 2.25zM10.34 20.5a1.875 1.875 0 003.32 0c-1.103.088-2.217.088-3.32 0z",
};

function initials(name) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function Icon({ path, className = "h-5 w-5" }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
            <path d={path} />
        </svg>
    );
}

function useNavigationGroups() {
    return [
        {
            title: null,
            items: [
                {
                    name: "Dashboard",
                    icon: icons.home,
                    href: route("dashboard"),
                    current: route().current("dashboard"),
                },
                {
                    name: "Kalkulator",
                    icon: icons.exchange,
                    href: route("kalkulator.index"),
                    current: route().current("kalkulator.*"),
                },
            ],
        },
        {
            title: "Keuangan",
            items: [
                {
                    name: "Rekening Bank",
                    icon: icons.card,
                    href: route("bank-accounts.index"),
                    current: route().current("bank-accounts.*"),
                },
                {
                    name: "Modal Usaha",
                    icon: icons.wallet,
                    href: route("business-capital.index"),
                    current: route().current("business-capital.*"),
                },
                {
                    name: "Operasional",
                    icon: icons.receipt,
                    href: route("operational-expenses.index"),
                    current: route().current("operational-expenses.*"),
                },
                {
                    name: "Kategori Operasional",
                    icon: icons.tag,
                    href: route("operational-categories.index"),
                    current: route().current("operational-categories.*"),
                },
                {
                    name: "Pendapatan Lain-lain",
                    icon: icons.trending,
                    href: route("other-incomes.index"),
                    current: route().current("other-incomes.*"),
                },
                {
                    name: "Lain-lain",
                    icon: icons.dots,
                    href: route("other-transactions.index"),
                    current: route().current("other-transactions.*"),
                },
            ],
        },
        {
            title: "Persediaan & Produksi",
            sections: [
                [
                    {
                        name: "Bahan Mentah",
                        icon: icons.tag,
                        href: route("raw-materials.index"),
                        current: route().current("raw-materials.*"),
                    },
                    {
                        name: "Pembelian Bahan Mentah",
                        icon: icons.bag,
                        href: route("raw-material-purchases.index"),
                        current: route().current("raw-material-purchases.*"),
                    },
                ],
                [
                    {
                        name: "Produksi",
                        icon: icons.settings,
                        href: route("productions.index"),
                        current: route().current("productions.*"),
                    },
                    {
                        name: "Vendor Produksi",
                        icon: icons.truck,
                        href: route("production-vendors.index"),
                        current: route().current("production-vendors.*"),
                    },
                ],
                [
                    {
                        name: "Kategori Produk",
                        icon: icons.tag,
                        href: route("product-categories.index"),
                        current: route().current("product-categories.*"),
                    },
                    {
                        name: "Barang Jadi",
                        icon: icons.box,
                        href: route("finished-goods.index"),
                        current: route().current("finished-goods.*"),
                    },
                    {
                        name: "Pembelian Barang Jadi",
                        icon: icons.cart,
                        href: route("finished-good-purchases.index"),
                        current: route().current("finished-good-purchases.*"),
                    },
                ],
            ],
        },
        {
            title: "Laporan",
            items: [
                {
                    name: "Cashflow",
                    icon: icons.exchange,
                    href: route("cashflows.index"),
                    current: route().current("cashflows.*"),
                },
                {
                    name: "Laporan Laba Rugi",
                    icon: icons.trending,
                    href: route("profit-loss.index"),
                    current: route().current("profit-loss.*"),
                },
                {
                    name: "Neraca Keuangan",
                    icon: icons.scale,
                    href: route("balance-sheet.index"),
                    current: route().current("balance-sheet.*"),
                },
                {
                    name: "Laporan Penjualan",
                    icon: icons.receipt,
                    href: route("reports.sales.index"),
                    current: route().current("reports.sales.*"),
                },
                {
                    name: "Laporan Persediaan",
                    icon: icons.box,
                    href: route("reports.inventory.index"),
                    current: route().current("reports.inventory.*"),
                },
            ],
        },
        {
            title: "Modul Bisnis",
            items: [
                {
                    name: "Penjualan",
                    icon: icons.cart,
                    href: route("sales.index"),
                    current: route().current("sales.*"),
                },
                {
                    name: "Piutang Pelanggan",
                    icon: icons.wallet,
                    href: route("receivables.index"),
                    current: route().current("receivables.*"),
                },
                {
                    name: "Pelanggan",
                    icon: icons.users,
                    href: route("customers.index"),
                    current: route().current("customers.*"),
                },
                {
                    name: "Kanal Penjualan",
                    icon: icons.tag,
                    href: route("sales-channels.index"),
                    current: route().current("sales-channels.*"),
                },
            ],
        },
    ];
}

function SidebarLink({ item, onNavigate }) {
    const base =
        "flex items-center gap-3 rounded-sm px-3 py-2 text-[14px] font-medium transition duration-150 ease-in-out";

    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            className={`${base} ${
                item.current
                    ? "bg-ink text-white"
                    : "text-body hover:bg-hairline-soft hover:text-ink"
            }`}
        >
            <Icon path={item.icon} />
            {item.name}
        </Link>
    );
}

function NavGroup({ group, onNavigate }) {
    const sections = group.sections ?? [group.items];
    const [open, setOpen] = useState(() =>
        sections.flat().some((item) => item.current),
    );

    if (!group.title) {
        return (
            <div className="space-y-1">
                {sections.flat().map((item) => (
                    <SidebarLink
                        key={item.name}
                        item={item}
                        onNavigate={onNavigate}
                    />
                ))}
            </div>
        );
    }

    return (
        <div>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-between px-3 py-2.5 text-left font-mono text-[11px] font-medium uppercase tracking-normal text-faint"
            >
                {group.title}
                <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
                >
                    <path
                        fillRule="evenodd"
                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                        clipRule="evenodd"
                    />
                </svg>
            </button>
            {open && (
                <div className="space-y-1">
                    {sections.map((sectionItems, index) => (
                        <div
                            key={index}
                            className={
                                index > 0
                                    ? "space-y-1 border-t border-hairline pt-1"
                                    : "space-y-1"
                            }
                        >
                            {sectionItems.map((item) => (
                                <SidebarLink
                                    key={item.name}
                                    item={item}
                                    onNavigate={onNavigate}
                                />
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function SidebarContent({ onNavigate }) {
    const groups = useNavigationGroups();

    return (
        <div className="flex h-full flex-col">
            <div className="flex h-16 shrink-0 items-center border-b border-hairline px-6">
                <Link href="/" className="text-[14px] font-semibold text-ink">
                    twigs.id
                </Link>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
                {groups.map((group) => (
                    <NavGroup
                        key={group.title ?? "main"}
                        group={group}
                        onNavigate={onNavigate}
                    />
                ))}
            </nav>
            <div className="border-t border-hairline p-3">
                <Link
                    href={route("profile.edit")}
                    className="flex items-center gap-3 rounded-sm px-3 py-2 text-[14px] font-medium text-body transition duration-150 ease-in-out hover:bg-hairline-soft hover:text-ink"
                >
                    <Icon path={icons.settings} />
                    Pengaturan
                </Link>
            </div>
        </div>
    );
}

function lowStockItemHref(item) {
    return item.type === "finished_good"
        ? route("finished-goods.show", item.id)
        : route("raw-materials.index");
}

export default function AuthenticatedLayout({ header, children }) {
    const { auth, lowStock } = usePage().props;
    const user = auth.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-canvas">
            {/* Desktop sidebar */}
            <div className="hidden border-r border-hairline bg-canvas-elevated lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col print:hidden">
                <SidebarContent />
            </div>

            {/* Mobile sidebar */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div
                        className="fixed inset-0 bg-ink/30"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="relative z-50 flex h-full w-64 max-w-[85vw] flex-col bg-canvas-elevated shadow-card">
                        <SidebarContent
                            onNavigate={() => setSidebarOpen(false)}
                        />
                    </div>
                </div>
            )}

            <div className="print:pl-0 lg:pl-64">
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-4 border-b border-hairline bg-canvas/80 px-4 backdrop-blur-sm sm:px-6 lg:px-8 print:hidden">
                    <button
                        type="button"
                        aria-label="Buka Menu"
                        className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-body transition duration-150 ease-in-out hover:bg-hairline-soft lg:hidden"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <svg
                            className="h-6 w-6"
                            stroke="currentColor"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 6h16M4 12h16M4 18h16"
                            />
                        </svg>
                    </button>

                    <div className="flex-1" />

                    <Dropdown align="right" width="56">
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                aria-label="Notifikasi Stok"
                                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-mute shadow-border transition duration-150 ease-in-out hover:bg-hairline-soft hover:text-ink focus:outline-none"
                            >
                                <Icon path={icons.bell} className="h-5 w-5" />
                                {lowStock?.count > 0 && (
                                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-error" />
                                )}
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content
                            contentClasses="bg-canvas-elevated"
                            width="72"
                        >
                            <div className="border-b border-hairline px-4 py-3">
                                <p className="text-[14px] font-medium text-ink">
                                    Stok Menipis
                                </p>
                            </div>
                            {(!lowStock || lowStock.items.length === 0) && (
                                <p className="px-4 py-4 text-[13px] text-mute">
                                    Semua stok masih aman.
                                </p>
                            )}
                            {lowStock?.items.map((item) => (
                                <Dropdown.Link
                                    key={`${item.type}-${item.id}`}
                                    href={lowStockItemHref(item)}
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-ink">
                                            {item.name}
                                        </span>
                                        <span className="flex-shrink-0 text-[12px] text-error">
                                            {formatNumber(item.current_stock)} /
                                            min {formatNumber(item.min_stock)}{" "}
                                            {item.unit}
                                        </span>
                                    </div>
                                </Dropdown.Link>
                            ))}
                            {lowStock?.count > lowStock?.items.length && (
                                <Dropdown.Link
                                    href={route("finished-goods.index")}
                                >
                                    Lihat semua
                                </Dropdown.Link>
                            )}
                        </Dropdown.Content>
                    </Dropdown>

                    <Dropdown align="right" width="56">
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition duration-150 ease-in-out hover:bg-hairline-soft focus:outline-none"
                            >
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[12px] font-medium text-white">
                                    {initials(user.name)}
                                </span>
                                <span className="hidden text-[14px] font-medium text-ink sm:block">
                                    {user.name}
                                </span>
                                <svg
                                    className="h-4 w-4 text-mute"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content contentClasses="bg-canvas-elevated">
                            <div className="border-b border-hairline px-4 py-3">
                                <p className="truncate text-[14px] font-medium text-ink">
                                    {user.name}
                                </p>
                                <p className="truncate text-[13px] text-mute">
                                    {user.email}
                                </p>
                            </div>
                            <Dropdown.Link href={route("profile.edit")}>
                                Profile
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route("logout")}
                                method="post"
                                as="button"
                            >
                                Log Out
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </header>

                {header && (
                    <div className="border-b border-hairline bg-canvas px-4 py-6 sm:px-6 lg:px-8 print:hidden">
                        {header}
                    </div>
                )}

                <main>{children}</main>
            </div>
        </div>
    );
}
