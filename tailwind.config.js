import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Geist', ...defaultTheme.fontFamily.sans],
                mono: ['Geist Mono', ...defaultTheme.fontFamily.mono],
            },
            colors: {
                ink: '#171717',
                body: '#4d4d4d',
                mute: '#8f8f8f',
                faint: '#a1a1a1',
                hairline: '#ebebeb',
                'hairline-soft': '#f2f2f2',
                canvas: '#fafafa',
                'canvas-elevated': '#ffffff',
                link: '#0070f3',
                'link-deep': '#0761d1',
                'link-soft': '#d3e5ff',
                error: '#ee0000',
                'error-deep': '#c50000',
                warning: '#f5a623',
                'warning-soft': '#ffefcf',
                'warning-deep': '#ab570a',
                violet: '#7928ca',
                cyan: '#50e3c2',
                pink: '#ff0080',
                magenta: '#eb367f',
            },
            borderRadius: {
                pill: '100px',
                'pill-category': '64px',
            },
            boxShadow: {
                // ponytail: shadow-as-border technique from DESIGN.md, one shared token instead of per-component values
                border: '0px 0px 0px 1px rgba(0,0,0,0.08)',
                'border-light': '0px 0px 0px 1px rgb(235,235,235)',
                card: '0px 0px 0px 1px rgba(0,0,0,0.08), 0px 2px 2px rgba(0,0,0,0.04), 0px 0px 0px 1px #fafafa',
            },
        },
    },

    plugins: [forms],
};
