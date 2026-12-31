import type { ReactNode } from 'react'

// ======================================================================
// 🛡️ The privacy page (/privacy), written for parents, in plain words.
// ======================================================================

// TODO(owner): put the email address parents can write to here, e.g. 'hello@yourdomain.com'
export const CONTACT_EMAIL = ''

const UPDATED = '28 December 2026'

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow">
      <h2 className="mb-2 text-xl font-extrabold text-sky-800">{title}</h2>
      <div className="space-y-2 text-base font-semibold leading-relaxed text-slate-700">{children}</div>
    </section>
  )
}

export default function Privacy() {
  const contact = CONTACT_EMAIL ? (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-extrabold text-sky-700 underline">
      {CONTACT_EMAIL}
    </a>
  ) : (
    'the Circuit Kids team (ask the teacher or person who shared Circuit Kids with you)'
  )
  return (
    <div className="min-h-dvh bg-sky-100 px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-4">
        <a href="/" className="font-extrabold text-sky-700 underline">
          ← Back to Circuit Kids
        </a>
        <h1 className="text-3xl font-extrabold text-sky-700 sm:text-4xl">🛡️ Privacy at Circuit Kids</h1>
        <p className="font-bold text-slate-600">For parents and guardians. Last changed {UPDATED}.</p>

        <Part title="What we save">
          <p>When a child makes an account, a grown-up gives us:</p>
          <ul className="list-disc pl-6">
            <li>a <b>player name</b> (we ask for a made-up name, not a real full name) and a picture (an emoji)</li>
            <li>the child's <b>age</b>, the <b>class</b> they study in (to open the right school book) and a <b>grown-up's email address</b></li>
            <li>if you choose to: country, experience, email language, school name, trainer's name</li>
            <li>a <b>password</b>, stored only in scrambled form (we can never read it)</li>
          </ul>
          <p>While the child plays we save their <b>progress</b>: finished missions and lessons, badges, libraries, their circuits and the code they typed. For missions we also save how the code was written (typed, typed by Volt, or pasted) and how long it took, so a teacher can see where a child needs help. In Free Build we save the circuits the child keeps, with the names they give them, and the board they are working on. Children who use My school book: their results in each chapter (their teacher and school see them too), and their opinion of a chapter if they send one (only the Circuit Kids owner reads it).</p>
          <p>We do <b>not</b> use advertising, we do not sell or share the details with anyone, and there is no chat between children. Sensors a child invents in the sensor lab (their name, picture and how they are made) are saved too, and we look at them. A teacher can write a short comment on a child's Free Build; the child cannot write back.</p>
        </Part>

        <Part title="Why">
          <ul className="list-disc pl-6">
            <li>so the child can log in on any phone or computer and carry on where they stopped</li>
            <li>to send the grown-up a <b>weekly progress email</b> (only if you agreed; you can stop it any time)</li>
            <li>to send a code when a password is forgotten</li>
            <li>to show <b>one message a day</b> on the child's device (only if you agreed, when making the account or later, and the browser was allowed to show messages; you can switch it off any time in ⚙️ My account). For this we save the address the browser gives us for that device. Google, Apple, Microsoft or Mozilla deliver an empty message; the words come from us</li>
            <li>to see, in total, how many children use Circuit Kids and which lessons need to be better</li>
          </ul>
        </Part>

        <Part title="Where it is kept, and who can see it">
          <p>
            The details are kept on <b>Cloudflare</b> (a large, secure web company) and sent only over a secure (https) connection. Only the Circuit Kids
            owner can see the list of accounts, and what each child finished and made (missions, chapters and Free Builds). Emails are sent through an email service that only receives the address and the email itself.
          </p>
          <p>The game also keeps a copy of the progress on your own device, so a short internet drop loses nothing.</p>
        </Part>

        <Part title="Schools and teachers">
          <p>
            A child can type a <b>class code</b> from their teacher (at sign-up, or later in ⚙️ My account). Then that teacher, and the school's Circuit Kids
            account, can see the child's player name, picture, age group, class, progress and how the code of each mission was written, and the child's Free Builds (also the one on the board now). The teacher can give a build stars and a comment. They <b>never</b> see the grown-up's email or the password.
          </p>
          <p>Teachers get their accounts only after their school approves them; school accounts are made only by the Circuit Kids team. The teacher also chooses which lessons the class sees. To leave a class, ask the teacher or the school: they can take a child out at any time.</p>
        </Part>

        <Part title="Your choices">
          <ul className="list-disc pl-6">
            <li><b>Stop the weekly email:</b> the link at the bottom of every email, or ⚙️ My account in the game.</li>
            <li><b>Stop the daily message:</b> ⚙️ My account, or log out.</li>
            <li><b>Change the email or password:</b> ⚙️ My account.</li>
            <li>
              <b>Delete everything:</b> ⚙️ My account → Delete my account. This removes the account, the email, the progress and the code at once, for ever.
            </li>
            <li>To see the details we hold, or for any question: write to {contact}.</li>
          </ul>
        </Part>

        <Part title="Playing as a guest">
          <p>Guests can play everything without giving us anything. Nothing is saved, and nothing is sent to us.</p>
        </Part>
      </div>
    </div>
  )
}
