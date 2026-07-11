import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const baseClasses = {
    popup: 'rounded-lg !bg-canvas-elevated !shadow-card',
    title: '!text-[18px] !font-semibold !text-ink',
    htmlContainer: '!text-[14px] !text-body',
    confirmButton: 'rounded-md !bg-ink px-4 py-2 !text-[14px] !font-medium !text-white',
    cancelButton: 'rounded-md !bg-hairline-soft px-4 py-2 !text-[14px] !font-medium !text-ink',
    actions: 'gap-2',
};

export function confirmDialog({ title, text, confirmText = 'Ya, lanjutkan', cancelText = 'Batal', danger = false }) {
    return Swal.fire({
        title,
        text,
        icon: danger ? 'warning' : 'question',
        showCancelButton: true,
        confirmButtonText: confirmText,
        cancelButtonText: cancelText,
        reverseButtons: true,
        buttonsStyling: false,
        customClass: {
            ...baseClasses,
            confirmButton: danger
                ? 'rounded-md !bg-error px-4 py-2 !text-[14px] !font-medium !text-white'
                : baseClasses.confirmButton,
        },
    }).then((result) => result.isConfirmed);
}

export default Swal;
