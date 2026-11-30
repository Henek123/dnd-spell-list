import React from 'react'
import './styles/LogInModal.css'
import Login from './Login'
import Register from './Register'
import { X } from 'lucide-react';


export default function LogInModal(props) {
    const {
        auth,
        setShowLogInModal,
        setUserUID,
        userUID
    } = props;
    const [signUp, setSignUp] = React.useState(false);
    const modalRef = React.useRef(null);

    React.useEffect(() => {
        const previouslyFocused = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setShowLogInModal(false);
            } else if (event.key === 'Tab') {
                event.stopPropagation();
                const focusable = [...modalRef.current.querySelectorAll(
                    'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])'
                )].filter(element => element.getClientRects().length > 0);
                if (!focusable.length) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (!modalRef.current.contains(document.activeElement)) {
                    event.preventDefault();
                    (event.shiftKey ? last : first).focus();
                } else if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown, true);

        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
            document.body.style.overflow = previousOverflow;
            if (previouslyFocused && previouslyFocused.isConnected) previouslyFocused.focus();
        };
    }, [setShowLogInModal]);

    React.useEffect(() => {
        const target = userUID
            ? modalRef.current.querySelector('.close-btn')
            : modalRef.current.querySelector('input');
        if (target) target.focus();
    }, [signUp, userUID]);

    React.useEffect(() => {
        if (!userUID) return undefined;
        const timeout = window.setTimeout(
            () => setShowLogInModal(false),
            1000
        );
        return () => window.clearTimeout(timeout);
    }, [userUID, setShowLogInModal]);

  return (
    <div className='login-container'>
        <div className='dimmed' onClick={() => setShowLogInModal(false)}></div>
        <div ref={modalRef} className='modal' role='dialog' aria-modal='true' aria-labelledby='auth-modal-title'>
            <div className='modal-header'>
                <div>
                    <h1 id='auth-modal-title'>{userUID ? 'You are logged in' : signUp ? 'Create account' : 'Welcome back'}</h1>
                    {!userUID && <p>{signUp
                        ? 'Create an account to sync your saved spells.'
                        : 'Log in to sync your saved spells.'}</p>}
                </div>
                <button type='button' className='close-btn' aria-label='Close' onClick={() => setShowLogInModal(false)}>
                    <X aria-hidden='true' />
                </button>
            </div>
            {userUID
                ? null
                : <>
                    {signUp
                        ? <Register
                            auth={auth}
                            setUserUID={setUserUID}
                            setShowLogInModal={setShowLogInModal}
                        />
                        : <Login
                            auth={auth}
                            setUserUID={setUserUID}
                            setShowLogInModal={setShowLogInModal}
                        />}
                    <div className='modal-switch'>
                        <span>{signUp ? 'Already have an account?' : 'New here?'}</span>
                        <button type='button' className='switch-mode' onClick={() => setSignUp(previous => !previous)}>
                            {signUp ? 'Log in' : 'Create account'}
                        </button>
                    </div>
                </>}
        </div>
    </div>
  )
}
