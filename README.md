# School Hub

A school directory for parents: 12 schools, each with its own details page (fees, stages, facilities, FAQ),
client-side filtering and a school comparison tool.

**Live:** https://moazzahmed36-hash.github.io/schoolhub-website/

![School Hub](image/home-hero.jpg)

## Pages

- `home.html`, the landing page (this is the site entry point; `index.html` redirects here)
- `schools.html`, all schools with filtering
- `school-details.html`, one page per school, generated from the school data
- `compare.html`, side-by-side school comparison
- `about.html`, `contact-us.html`
- `login.html`, `sign.html`, `profile.html`, password pages: the account screens from the course project

## Stack

HTML, CSS, JavaScript, Bootstrap 5, Font Awesome. No build step.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/home.html

## Team

Three Dos capstone project. Built with my team.
