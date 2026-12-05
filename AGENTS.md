<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep homepage portrait assets independent of the biography photo so section-specific image changes do not alter other pages.
- Bundle every site image as a file in src/assets imported directly (no CDN asset pointers); the shared header imports one logo file so all pages match and images load on the self-hosted VPS.
- Validate appointment requests in a shared schema and insert them through a server function using the publishable key and an anonymous insert-only policy; deny public reads and writes beyond inserts so patient contact data stays private and the same deployment works on the VPS.
- Style appointment submission actions through the shared Button request variant and semantic CSS tokens so their appearance can change independently of other site actions.
- Run VPS SMTP in a standalone Node process bound to loopback; server functions call it with fetch after storing requests so Node-only mail dependencies never enter Worker bundles and delivery failures never lose submissions.
