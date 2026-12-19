/**
 * JSON for a <script type="application/ld+json"> tag. "<" is escaped so text typed in the admin (role titles and
 * descriptions) can never close the script tag.
 */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
