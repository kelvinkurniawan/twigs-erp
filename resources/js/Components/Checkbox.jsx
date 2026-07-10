export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded-sm border-hairline text-ink focus:ring-ink ' +
                className
            }
        />
    );
}
