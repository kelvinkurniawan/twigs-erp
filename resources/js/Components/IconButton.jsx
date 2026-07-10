export default function IconButton({ icon: Icon, label, className = '', ...props }) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            className={`inline-flex items-center justify-center rounded-md p-1.5 transition hover:bg-hairline-soft ${className}`}
            {...props}
        >
            <Icon className="h-4 w-4" />
        </button>
    );
}
