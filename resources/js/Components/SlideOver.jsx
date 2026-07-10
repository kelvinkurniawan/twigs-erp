import {
    Dialog,
    DialogPanel,
    Transition,
    TransitionChild,
} from '@headlessui/react';

export default function SlideOver({ children, title, show = false, onClose = () => {} }) {
    return (
        <Transition show={show}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-ink/30" />
                </TransitionChild>

                <div className="fixed inset-0 flex justify-end overflow-y-auto">
                    <TransitionChild
                        enter="ease-out duration-300"
                        enterFrom="translate-x-full"
                        enterTo="translate-x-0"
                        leave="ease-in duration-200"
                        leaveFrom="translate-x-0"
                        leaveTo="translate-x-full"
                    >
                        <DialogPanel className="flex h-full w-full max-w-md flex-col bg-canvas-elevated shadow-card">
                            <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
                                <h2 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                                    {title}
                                </h2>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="text-mute hover:text-ink"
                                >
                                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L10.94 12l-5.72 5.72a.75.75 0 101.06 1.06L12 13.06l5.72 5.72a.75.75 0 101.06-1.06L13.06 12l5.72-5.72a.75.75 0 00-1.06-1.06L12 10.94 6.28 5.22z" />
                                    </svg>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
                        </DialogPanel>
                    </TransitionChild>
                </div>
            </Dialog>
        </Transition>
    );
}
