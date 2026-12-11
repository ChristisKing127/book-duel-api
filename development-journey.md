# Development journey: [Book Duel] API

Student: [Christian Mark C. Sta Ana] · Section: [3-1 ] · Group: [group 1]

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: [Dec 5 2026] · Time spent: [3hrs]
- Goal: [installation of week 12-18]
- What I built: [unzipped and transfered files from the week 12-18 kit]
- Evidence: [pull request link] · [git commit -m "chore: install the Weeks 12-18 kit"]
- Problem I hit: [had problem with step 6-7]
- How I solved it: [.env already had a valid 64-character hex JWT secret, so I kept it and did not reveal or overwrite it. I updated .env.example with the Node.js command and a placeholder, and kept JWT_SECRET and CORS_ORIGINS in the required-key list. I also made the JWT expiry config available to the token helper. Step 7: .gitignore ignores coverage/ and uploads/**, while explicitly allowing upload directories and their .gitkeep files. I verified the ignore patterns.]
- Decision I made and why: [a rule, a limit or a name, and its cost]
- Changes to my design set: [none]
- What I would explain to a classmate: [follow what is already been given]

## M2 · The question bank

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
