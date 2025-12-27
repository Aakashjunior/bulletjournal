import React from 'react';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
}

export default function ConfirmationModal({ isOpen, onClose, onConfirm, title, message }: ConfirmationModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-paper border-2 border-ink/20 p-6 rounded-lg shadow-xl max-w-sm w-full mx-4 transform transition-all scale-100">
                <h3 className="text-xl font-serif text-ink mb-2 border-b border-ink/10 pb-2">{title}</h3>
                <p className="font-serif text-ink/80 mb-6">{message}</p>
                <div className="flex justify-end gap-4">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-serif text-ink/60 hover:text-ink transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className="px-4 py-2 bg-red-800 text-paper font-serif text-sm rounded hover:bg-red-900 transition-colors shadow-md"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}
