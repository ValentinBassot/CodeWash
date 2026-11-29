import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ResetModal from './ResetModal';

const setup = (props = {}) => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    const view = render(<ResetModal isOpen onClose={onClose} onConfirm={onConfirm} {...props} />);
    const input = view.container.querySelector('input');
    const type = (text) => fireEvent.change(input, { target: { value: text } });
    return { onClose, onConfirm, input, type, view };
};

const deleteButton = () => screen.getByRole('button', { name: 'Delete' });

describe('ResetModal', () => {
    it('renders nothing while closed', () => {
        const { view } = setup({ isOpen: false });
        expect(view.container.firstChild).toBeNull();
    });

    it('keeps the delete button disabled until DELETE is typed, in any case', () => {
        const { type } = setup();
        expect(deleteButton().disabled).toBe(true);
        type('del');
        expect(deleteButton().disabled).toBe(true);
        type('delete');
        expect(deleteButton().disabled).toBe(false);
    });

    it('ignores characters beyond the length of the confirmation word', () => {
        const { type, input } = setup();
        type('DELETEX');
        expect(input.value).toBe('');
        type('DELETE');
        expect(input.value).toBe('DELETE');
    });

    it('erases the progress only when the word is confirmed', () => {
        const { type, onConfirm } = setup();
        type('delete');
        fireEvent.click(deleteButton());
        expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it('does not erase anything when the form is submitted with a wrong word, and tells why', () => {
        const { type, onConfirm, input } = setup();
        type('DEL');
        fireEvent.submit(input.closest('form'));
        expect(onConfirm).not.toHaveBeenCalled();
        expect(screen.getByText('Please type DELETE to confirm.')).toBeTruthy();
        type('DELE');
        expect(screen.queryByText('Please type DELETE to confirm.')).toBeNull();
    });

    it('closes from Cancel, the cross and the backdrop without erasing anything', () => {
        const { onClose, onConfirm, view } = setup();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        fireEvent.click(view.container.querySelector('button.absolute'));
        fireEvent.click(view.container.querySelector('.bg-black\\/70'));
        expect(onClose).toHaveBeenCalledTimes(3);
        expect(onConfirm).not.toHaveBeenCalled();
    });

    it('forgets what was typed when it is closed', () => {
        const { type, input } = setup();
        type('DEL');
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(input.value).toBe('');
    });

    it('focuses the field when the letter slots are clicked', () => {
        const { input, view } = setup();
        input.blur();
        fireEvent.click(view.container.querySelector('.relative.w-full'));
        expect(document.activeElement).toBe(input);
    });
});
