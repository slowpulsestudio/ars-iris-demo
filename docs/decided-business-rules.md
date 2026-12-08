# Decided business rules

The product rules the designer has decided for this prototype, in one place. UI rules (how screens behave, such as modal heights) are in [decided-UI-rules.md](decided-UI-rules.md). They are separate from two other things:

- `business-rules.md` (repo root) is the draft taken from the requirements board. Its first line says "DRAFT DO NOT USE", and its rules are unconfirmed. `docs/business-rules-audit.md` checks that draft against the app.
- Figma. Figma stays the source of truth for how things look. A rule here that differs from Figma is also an item in `docs/review-notes.md` and, where it is a design change, on the Design update recommendations page.

Each rule has an ID, what it says, where it comes from, where it is built and an Example: a link to a page in the prototype that shows it. The Business rules page under Design review shows this file. When the designer decides a new rule, add it here in the same commit as the change.

## Entra and AD

**ENT-1. Entra objects have no location.** AD objects sit in a folder (a location); Entra objects do not. Everything below follows from this.
- Source: designer, 16 Nov 2026.
- Example: [Users, Entra location](#/users?filter=Location~Entra), [Groups](#/groups)

**ENT-2. Creating an Entra user or group never asks for a location.**
- The New Entra User form has no "Select destination folder" button and no location under the title.
- The New Entra Distribution Group form is one step (General), with no stepper and no Select folder step.
- The object is made straight in a tenant: the tenant you are viewing in the Tree view, otherwise the first one (3bf67d). The "created" toast does not say "in [location]".
- New AD users and AD groups still choose a folder.
- Built: `views/UsersPage/CreateObjectModal/` (`entra` option), `views/GroupsPage/CreateGroupModal.tsx`, kit `ARSNewObjectTemplate` (the location line is left out when empty).
- Example: [New Entra User](#/users?dialog=create&type=Entra+User), [New Entra Distribution Group](#/groups?dialog=new-entra-group), [New AD User, which still picks a folder](#/users?dialog=create&type=AD+User)

**ENT-3. Entra objects are not moved, and nothing is moved into Entra ID.**
- Every Move sheet (users, groups, OUs, several objects) shows Active Directory only, and the left panel refuses drops on Entra.
- The Copy sheet still shows Entra ID, so Entra groups can be copied.
- The Users list's action bar leaves Move out when any selected user is in Entra. Entra groups have no Move (requirements board 531:1408).
- Source: designer ("You asked for this" in `docs/review-notes.md`, Flow 6; Move on the bar, Flow 2).
- Not moved anywhere an Entra object appears: Tree view lists (row menus, the action bar, dragging), an Entra user's page, an Entra group's page and the generic object page. AD objects keep Move.
- Example: [Users, an Entra user ticked (no Move)](#/users?select=liam-bennett), [Groups, Move sheet](#/groups?dialog=move&target=o1d-builtin-o23)

**ENT-4. Entra rows show their directory where AD rows show a folder.**
- Detail: A user's Location column reads `Entra`, `Entra2`, `Entra3` or `Entra4`; an Entra group's Directory column reads its tenant (for example `3bf67d.onmicrosoft.com`). AD rows read a folder path (`AD3\Staff`, `O1D.local\Builtin`). This text is not a place you can move to.
- Built: `views/UsersPage/mockUsers.ts`, `lib/directoryFilter.ts`.
- Example: [Users, Location column](#/users), [Groups, Directory column](#/groups)

## Lists and navigation

**LST-1. The directory filter follows the list's own column.**
- Detail: "All directories" in the Flat view panel filters Users, Groups and Management units by the directory their Location or Directory column shows. Ticking none shows nothing, and the button reads "No directories".
- Source: designer. Built: `lib/directoryFilter.ts`.
- Example: [Users](#/users), [Groups](#/groups), [Managed Units](#/management-units)

**LST-2. The action bar shows wherever rows can be ticked.**
- Detail: Users, Tree view lists, Groups, Managed units, a group's and a user's Memberships, a user's Roles and Favourites. Where there is no flow behind Copy, Move or Delete, they do nothing.
- Source: designer.
- Example: [Users, rows ticked](#/users?select=isabella-clark,liam-bennett), [Managed units](#/management-units?select=global-security), [Group Memberships](#/tree/o1d-builtin/o1d-builtin-o1?tab=memberships&select=o1d-test-ou-o2261,o1d-test-ou-o2266), [User Roles](#/users/isabella-clark?tab=roles)

**LST-3. Paging is always in view, and only one floating layer shows at a time.**
- Detail: Paging stays at the bottom of the list, the action bar floats above it, and the bar flies out while a side sheet is open and back in when it closes.
- Source: designer. Built: `ActionBar`, `lib/sideSheetStore.ts`, `ARSPagination`.
- Example: [Users, two rows ticked](#/users?select=isabella-clark,liam-bennett), scroll to the bottom; [open a Move sheet with rows ticked](#/groups?select=o1d-builtin-o23&dialog=move&target=o1d-builtin-o23)

**LST-4. The Move and Copy sheets start at Managed directories.** Access templates and Managed units are not destinations.
- Detail: Access templates and Managed units are not destinations, in the sheets or by dragging in the left panel.
- Source: designer.
- Example: [Groups, Move sheet](#/groups?dialog=move&target=o1d-builtin-o23)

**LST-5. The breadcrumb shows the whole path** on Tree view pages, each folder opening its list.
- Source: designer.
- Example: [Security Users in the Tree view](#/tree/o1d-builtin/o1d-builtin-o23)

**LST-6. The directory panel starts closed for David and Werner, open for Lisa.** Each persona remembers its own choice.
- Source: designer.
- Example: [Users, as David](#/users)

**LST-7. No action bar shows Properties, and Copy shows only for a single object.**
- Detail: Every action bar leaves Properties out, whatever is selected: one row or several, one object type or mixed. Copy applies to one object, so it is hidden whenever more than one row is selected. Figma draws Properties in every ARS_Action_bar variant (ARS - Primary 2385:59821).
- Source: designer, 3 Dec 2026. Built: kit `ARSActionBar` (no variant has Properties; Copy is left out when `selectedCount > 1`).
- Example: [Users, one row ticked](#/users?select=isabella-clark), [two rows ticked](#/users?select=isabella-clark,liam-bennett), [mixed users and groups, no Copy](#/management-units/compliance?select=compliance-m0,compliance-m2)

**LST-8. A group opens in the view you came from.** From the Flat view a group opens at its own address under Groups and the Flat view stays selected; from the Tree view it opens in its folder and the Tree view stays selected.
- Detail: Groups list rows, a user's Memberships tab and the groups in a group's Memberships tab open `#/groups/<id>` while the Flat view is showing. Back, Previous, Next and J/K walk the Groups list, and the breadcrumb reads Directory Management / Groups / the group. The Tree view's group addresses (`#/tree/<folder>/<id>`) work as before.
- Source: designer, 8 Dec 2026. Built: route `groupDetail` in `lib/router.ts`, `views/GroupsPage/GroupDetailPage.tsx` (the Tree detail page with `flat`), `lib/groupLinks.ts`.
- Example: [Isabella Clark, Memberships](#/users/isabella-clark?tab=memberships), [a group from the Flat view](#/groups/o1d-test-ou-o1444), [the same group in the Tree view](#/tree/o1d-test-ou/o1d-test-ou-o1444)

## Counts and tabs

**CNT-1. One count for a thing, wherever it shows.**
- Detail: A user's Group memberships and Assigned roles tile, the tab label ("Memberships (2)") and the list under the tab show the same number. The tile is a button that opens the tab.
- Source: designer.
- Example: [Isabella Clark, Overview and Memberships](#/users/isabella-clark?tab=memberships)

## Creating things

**CRT-1. Users > Create is the New User menu** (New Entra User, New AD User, Add User).
- Detail: Not the long New object menu, which stays on the Tree view. Add User opens a Coming soon dialog.
- Source: designer.
- Example: [Users, Create](#/users)

**CRT-2. The Groups list's Create menu** has AD group and Entra group.
- Source: designer.
- Example: [Groups, Create](#/groups)

**CRT-3. A new AD group has three steps:** General, Exchange options, Select folder.
- Detail: The folder defaults to O1D.local from the Groups list, or to the current folder in the Tree view.
- Source: designer. The folder step is drawn as New User's Select folder step (Figma 3651:20393), 16 Nov 2026.
- Example: [New AD Group](#/groups?dialog=new-group)

**CRT-4. A new AD user has three steps:** General, Account, Select folder.
- Detail: The folder is picked in the step (Figma 3651:20393), not with a "Select destination folder" button and its side sheet.
- Source: designer, 16 Nov 2026. Built: `views/SelectFolderStep/`, `views/UsersPage/CreateObjectModal/`.
- Example: [New AD User](#/users?dialog=create&type=AD+User)

## Anything not built

**NEW-1. Unbuilt tabs, pages and actions say "Coming soon".**
- Detail: They show the interactive Vault figure with disabled-looking text. An action with no design (Deprovision and Deactivate on a user, Add User) opens a dialog with the same content; its Cancel and Confirm just close it.
- Source: designer. Built: `views/ComingSoon/`, `views/ObjectModals/ComingSoonModal.tsx`.
- Example: [Add User, Coming soon](#/users?dialog=add-user), [Deactivate](#/users?dialog=deactivate&target=isabella-clark)
