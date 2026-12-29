'use client';

import { useState } from 'react';
import './SignupBox.css';
import { asset } from '../../content/asset';

// The email box fixed to the bottom of the screen.
export default function SignupBox() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    // NOT CONNECTED YET: the address isn't saved anywhere. Send `email` to your
    // mailing-list service here.
    setSent(true);
    setEmail('');
  }

  return (
    <form className="signup frost" onSubmit={handleSubmit}>
      <label className="signup__label" htmlFor="signup-email">
        Stay Updated
      </label>
      <div className="signup__row">
        <input
          id="signup-email"
          type="email"
          required
          autoComplete="email"
          placeholder={sent ? 'Thanks!' : 'Enter your email'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="icon-button" aria-label="Sign up">
          <img src={asset('/icons/arrow.svg')} width="10" height="7.364" alt="" />
        </button>
      </div>
    </form>
  );
}
