# Administrator guide

## Set up access

1. After the change is merged, open [Pages CMS](https://app.pagescms.org/) and sign in using the GitHub account that owns the repository.
2. When offered, install the [Pages CMS GitHub App](https://github.com/apps/pages-cms) and grant it access to **only** `hdmkalhara/darmodaya-website`. Open that project and choose its `main` branch. Its form layout comes from `.pages.yml`.
3. Under **Collaborators**, choose **Invite collaborator** and invite only selected school staff using their individual email addresses. Each person signs in with the address that received the invitation. Remove access from the same tab when a person leaves. Check GitHub's repository settings separately if that person previously had GitHub write access.
4. Test with a separate email account before inviting the wider team. Confirm an invited editor can save, that an uninvited address cannot edit, and that the editor cannot manage the project or touch website code. In the project picker, a manager can first select the development branch to try the forms with sample content. Avoid using confidential examples.
5. Once authorized and merged, make a small, approved change on `main`. Confirm it appears in GitHub commit history, that the Pages deployment finishes, and that the public page reflects the change. Check the previous and updated versions in both languages.

The owner manages the site, invitations, configuration and Git history. The principal and selected teachers can share one CMS editor role. Give trusted editors CMS access by email without granting them GitHub repository write access. The free plan gives those editors access to all configured forms and media. Agree internally which material each person updates and who approves publication. Only managers with GitHub write access can manage invitations or configuration. [Access documentation](https://pagescms.org/docs/guides/collaborators/).

## Publish and recover

An editor's save commits to the selected branch. Content marked **Published** can appear once the public branch deploys and its publication date arrives. **Hidden** removes the record from the website display. The public repository and commit history are visible, including hidden records and uploaded images. Upload only material approved for public release and keep private drafts and personal records elsewhere.

For a mistaken save, open the corresponding file under `content/` on GitHub, select **History** and inspect the last good revision. Restore that content in the dashboard or have the owner make a corrective commit. For a deleted image, retrieve it from a prior commit and restore it under its original path. For a wider failure, revert the offending commit on `main` using a new commit. Do not rewrite shared history.

## Troubleshoot

| Symptom | What to check |
| --- | --- |
| The project is missing | Confirm the GitHub App was granted access to the school repository. An invited editor must use the invited email and look under the repository owner's project list. |
| The forms are missing | Select the branch containing `.pages.yml`. |
| A save is absent from the public site | Check the branch, Published status, dates, and the repository's Actions tab for the Pages deployment. Refresh the page after deployment. |
| A photo is missing | Confirm the file exists at the selected path, the album is published, and the photo's public approval box is checked. |
| The app is unavailable | Visitors can still use GitHub Pages. The owner can make urgent edits through GitHub in the appropriate content file. |

## Cost and limits

| Component | Expected monthly cost |
| --- | --- |
| GitHub Pages on the existing public repository and `github.io` address | US$0 |
| Hosted Pages CMS Free and collaborator email access | US$0 |
| Photos and public PDFs stored in the same repository | US$0 |
| Separate database, domain or storage subscription | US$0 |

Hosted Pages CMS Free includes the editing interface, media and basic email collaboration. The provider publishes invitation limits of 50 per batch, 100 per sender per UTC day and 200 per repository per UTC day. Its 1,000 monthly operations allowance is for the REST API and MCP, neither of which the site uses. The provider does not state a total editor cap or a dashboard per-file limit on the reviewed Free and media pages. If the dashboard rejects a large file, resize it and retry. [Plans](https://pagescms.org/docs/billing/) · [Collaborators](https://pagescms.org/docs/guides/collaborators/) · [Media](https://pagescms.org/docs/guides/media/).

GitHub Pages allows a published site of up to 1 GB, has a soft bandwidth limit of 100 GB per month and a soft limit of 10 branch builds per hour. Batch edits and keep web photos small. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
