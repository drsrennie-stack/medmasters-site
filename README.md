# medmasters-site

The MedMasters Collaborative website. Plain HTML files, no build step.

## Files

| File | What it is |
|------|------------|
| `index.html` | Home page: classroom tools, custom builds, and Launch Studio |
| `compliance-notes.md` | Accessibility notes for the home page |
| `chalkcast.html` | chalkcast product page |
| `legal-policies.html` | Legal and policies |
| `site.css` | Colors, fonts, and layout shared by the home page and chalkcast page |
| `images/` | Pictures used on the pages |
| `soma/index.html` | SOMA landing page (embedded in Kajabi at /soma) |
| `soma/images/` | SOMA hero image and 1200 x 630 social share image |

## How to change something

1. Open the file on github.com and press the pencil icon.
2. Press Ctrl+F (Cmd+F on a Mac) and search for the words you want to change.
3. Type the new words between the tags. Leave the `<` and `>` parts alone.
4. Press "Commit changes". The live site updates in a minute or two.

To replace a picture, upload a new file to `images/` with the same name.

## Things to fill in before launch

- `chalkcast.html`: replace `KAJABI-CHECKOUT-LINK` (it appears twice) with the checkout link for the chalkcast offer.
- `legal-policies.html`: fill in `[14]` (refund window) and `[mailing address]`.

## Adding a new tool to the home page

In `index.html`, find `<!-- === EDUCATORS === -->`. Copy the chalkcast `<article class="card">` block, paste it under itself, and change the name, price, text, picture, and links.

## The header and footer

The home page (`index.html`) has its own menu and footer. The older menu and footer are in `chalkcast.html`. If you change a menu link, change it in both files.

## SOMA landing page

`soma/index.html` is the SOMA Metabolic and Functional Wellness landing page. Kajabi shows it through an embed, so editing the file here updates the Kajabi page automatically within a few minutes.

Kajabi embed code (paste into a full-width Custom Code section on the Kajabi page `/soma`):

```html
<iframe id="soma-landing" src="https://drsrennie-stack.github.io/medmasters-site/soma/?frameId=soma-landing"
        title="SOMA Metabolic and Functional Wellness" style="width:100%;border:0;min-height:900px;display:block"></iframe>
<script>
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.type !== "iframe-height" || d.id !== "soma-landing") return;
    document.getElementById("soma-landing").style.height = d.height + "px";
  });
</script>
```

Buttons link to Kajabi pages that still need to exist: `/soma-interest` (interest list form), `/soma-memberships`, `/soma-academy`. Change a link by searching `soma/index.html` for it.

Kajabi page details for `/soma`: page title "SOMA Metabolic and Functional Wellness | MedMasters"; SEO title "SOMA Metabolic Wellness by MedMasters Collaborative"; SEO description "Nurse-led metabolic and functional wellness with every claim evidence-rated. Opening soon in Stevens Point, WI, with virtual options. Join the interest list."; page image `soma/images/soma-share.jpg`.
