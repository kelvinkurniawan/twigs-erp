import { Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center rounded-full px-3 py-2 text-[14px] transition duration-150 ease-in-out focus:outline-none ' +
                (active
                    ? 'bg-hairline-soft text-ink'
                    : 'text-body hover:bg-hairline-soft hover:text-ink') +
                className
            }
        >
            {children}
        </Link>
    );
}
