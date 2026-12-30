"use client";
import { useEffect, useRef } from "react";
import { useForm, ValidationError } from "@formspree/react";

const FORMSPREE_FORM_ID = "meaknnlb";

export function MessageForm({
  professional = false,
}: {
  professional?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, handleSubmit, reset] = useForm(FORMSPREE_FORM_ID);

  useEffect(() => {
    if (state.succeeded) {
      formRef.current?.reset();
    }
  }, [state.succeeded]);

  return (
    <form
      ref={formRef}
      className="messageForm"
      onSubmit={(e) => {
        if (state.submitting) {
          e.preventDefault();
          return;
        }
        return handleSubmit(e);
      }}
      aria-label="Message Arjo"
      onInput={() => {
        if (!state.submitting && (state.succeeded || state.errors)) reset();
      }}
    >
      <fieldset disabled={state.submitting}>
        <label>
          {professional ? "Full Name" : "Your name"}
          <input
            name="name"
            required
            autoComplete="name"
            maxLength={80}
            pattern=".*\S.*"
            aria-invalid={
              Boolean(state.errors?.getFieldErrors("name").length) || undefined
            }
          />
          <ValidationError
            prefix="Name"
            field="name"
            errors={state.errors}
            className="fieldError"
            role="alert"
          />
        </label>
        <label>
          {professional ? "Email Address" : "Email address"}
          <input
            name="email"
            required
            type="email"
            autoComplete="email"
            maxLength={254}
            aria-invalid={
              Boolean(state.errors?.getFieldErrors("email").length) || undefined
            }
          />
          <ValidationError
            prefix="Email"
            field="email"
            errors={state.errors}
            className="fieldError"
            role="alert"
          />
        </label>
        {professional && (
          <label className="messageBody">
            Subject
            <input name="subject" required maxLength={150} pattern=".*\S.*" />
            <ValidationError
              field="subject"
              prefix="Subject"
              errors={state.errors}
              role="alert"
            />
          </label>
        )}
        <label className="messageBody">
          Message
          <textarea
            name="message"
            required
            rows={3}
            maxLength={2400}
            aria-invalid={
              Boolean(state.errors?.getFieldErrors("message").length) ||
              undefined
            }
          />
          <ValidationError
            prefix="Message"
            field="message"
            errors={state.errors}
            className="fieldError"
            role="alert"
          />
        </label>
        <input
          type="text"
          name="_gotcha"
          style={{ display: "none" }}
          tabIndex={-1}
          autoComplete="off"
        />
        <div className="dispatch">
          <button className="primary" type="submit" disabled={state.submitting}>
            {state.submitting ? "Sending…" : "Send message"}
            <svg
              className={state.succeeded ? "rocket flying" : "rocket"}
              viewBox="0 0 64 48"
              width="26"
              height="22"
              aria-hidden="true"
            >
              <path
                fill="#fff6df"
                stroke="#413125"
                d="M2 3 61 13 21 45 17 26Z"
              />
              <path fill="#b78c58" d="m17 26 44-13-38 18-2 14Z" />
              <path fill="#67472c" d="m21 45 2-14 7 5Z" />
              <path fill="#edd1a5" d="M23 31 61 13 39 41Z" />
            </svg>
          </button>
          <span role="status">
            {state.succeeded ? "Message sent. Thank you!" : ""}
          </span>
          <ValidationError
            errors={state.errors}
            className="formError"
            role="alert"
          />
        </div>
      </fieldset>
    </form>
  );
}
