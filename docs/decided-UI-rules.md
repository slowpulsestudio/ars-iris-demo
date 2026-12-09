# Decided UI rules

The UI rules the designer has decided for this prototype: how screens and components behave where Figma is silent or draws something else. Product rules are in [decided-business-rules.md](decided-business-rules.md). Figma stays the source of truth for how things look; a rule here that differs from Figma is also an item in `docs/review-notes.md` and on the Figma tidy-up page.

Each rule has an ID, what it says, where it comes from, where it is built and an Example: a link to a page in the prototype that shows it. The Business rules page under Design review shows this file under UI rules. When the designer decides a new rule, add it here in the same commit as the change.

## Navigation

**NAV-1. Breadcrumbs follow the route the user took.** They show visited pages, not the object's folder hierarchy.
- Detail: Show visited pages rather than the current object's directory hierarchy; breadcrumb links return to the visited page and its address state. Browser Back and Forward restore their trails.
- Source: designer. Built: `lib/navigationBreadcrumb.ts`, `lib/router.ts`, `views/AppShell/AppShell.tsx`; Figma's breadcrumb: ARS_WebUI2_Groups 167:6106.
- Example: [Isabella Clark, Memberships (breadcrumb follows the route taken)](#/users/isabella-clark?tab=memberships), [Compliance members](#/management-units/compliance)

**NAV-2. Customization is only visible to the Infrastructure Admin.**
- Detail: Other personas do not see Customization in the navigation and cannot open its pages directly in the prototype.
- Source: designer. Built: `lib/personas/`, `lib/verticals.ts`, `views/Customization/CustomizationPage.tsx`.
- Example: [Customization as Infrastructure Admin](#/admin-user/customization)

## Accordions

**ACC-1. Accordion sections open independently.** Any number of sections can be open at once.
- Source: designer, 9 Dec 2026. Built: `iris-new/src/components/Accordion/Accordion.tsx`; Figma: Iris UI Kit 9599:1298.
- Example: [Iris New Storybook](#/storybooks), open Accordion and expand multiple sections.

## Forms

**FORM-1. A new AD group's Pre-Windows 2000 name follows its Group name until edited.**
- Detail: Once the Pre-Windows field is edited, it stays independent for the rest of that form, even if cleared or changed back. Opening a new form restores inheritance.
- Source: designer, 3 Dec 2026. Built: `views/GroupsPage/CreateGroupModal.tsx`; Figma's form: ARS_WebUI2_Groups 2109:10097.
- Example: [New AD Group](#/groups?dialog=new-group), type a Group name and watch Pre-Windows 2000 name

**FORM-2. New object wizards select the destination in a final folder step.** One click selects the destination; no Cancel or Select buttons.
- Detail: One click selects the destination immediately, with no Cancel or Select buttons. The separate Create action remains. Move and Copy keep their separate confirmation.
- Source: designer. Built: `views/SelectFolderStep/`, used by `views/UsersPage/CreateObjectModal/` and `views/GroupsPage/CreateGroupModal.tsx`; Figma's selectors: ARS_WebUI2_CRUD 3651:20393 and 1746:14585.
- Example: [New AD User](#/users?dialog=create&type=AD+User), [New AD Group](#/groups?dialog=new-group); go to the last step

## Modals

**MOD-1. A modal with steps is as tall as its tallest step, on every step.**
- Detail: It hugs the full height of the tallest step's content and keeps that height on shorter steps, so the layout doesn't jump between steps and the footer buttons stay in one place, which also helps accessibility.
- Applies to every New object and New group form with a stepper: New AD User, New Entra User, the Tree view's other New object types and New AD Group. Figma keeps their body at a fixed 729px (ARS_New_Object_Template 3367:12947).
- The Select folder step (Figma 3651:20393) is never the tallest: its tree fills the height the other steps give it and scrolls.
- Source: designer, 16 Nov 2026. Built: kit `ARSNewObjectContentContainer` (`stepContents`: every step shares one grid cell, and the steps not on screen are hidden and inert), `views/UsersPage/CreateObjectModal/`, `views/GroupsPage/CreateGroupModal.tsx`.
- Example: [New AD User](#/users?dialog=create&type=AD+User), [New Entra User](#/users?dialog=create&type=Entra+User), [New AD Group](#/groups?dialog=new-group)

**MOD-2. Closing a New object form that has something filled in asks first, in the same modal.**
- Detail: The close button, Escape, a click outside the modal or the footer's ghost Discard button (before the main action) swaps the form for the Unsaved changes question (ARS_Modal_Form_Unsaved, ARS_WebUI2_CRUD 3534:19369) on the same backdrop, and the card resizes to it. It never opens a second modal over the form: only one floating layer shows at a time. Keep my progress, the question's close button, Escape or a click outside resizes the card back to the form, exactly as it was (same step, entries, ticked and opened folders); Discard changes discards the entries and closes. A form with nothing filled in closes straight away.
- The question is drawn in Figma (ARS_Delete 3718:44345): a secondary "Keep my progress" and the Iris Danger style "Discard changes" (white, red text and border, `danger-outline`), a divider under the header and none above the footer, regular text with the two button names semi bold, and 16px between the icon and the text. The object pages' edit mode keep the older Cancel and primary Confirm (ARS_Modal_Form_Unsaved 3534:19369). Figma's footer (ARS_.Modal_New_Object_Footer 3321:20516) has no Discard.
- The resize uses the Iris motion tokens: the card goes from one panel's size to the other's over `--oi-motion-duration-long` with `--oi-motion-ease-default`, and the new panel fades in over `--oi-motion-duration-default`. With reduced motion the panels swap at once.
- "Filled in" means a text field has a value; options, toggles, dropdowns and the destination folder don't count.
- Applies to every New object form, New User and New Group: New AD User, New Entra User, the Tree view's other New object types, New AD Group and New Entra Distribution Group. Figma's New Object template (ARS_New_Object_Template 3367:12947) doesn't say what closing does.
- Source: designer, 17 Nov 2026; the question redrawn in Figma 18 Nov 2026. Built: kit `ARSModalFormUnsaved` (`destructive`) and `ARSModalNewObjectFooter` (`onDiscard`, through `ARSNewObjectTemplate`), `views/NewObjectOverlay/` (the swap; the form stays mounted, hidden, under the question), used by `views/UsersPage/CreateObjectModal/` and `views/GroupsPage/CreateGroupModal.tsx`, `views/ModalOverlay/` (`panelKey`: a panel swapped in while open gets focus and the card resizes to it).
- Example: [New AD User](#/users?dialog=create&type=AD+User), type a name, then close it

**MOD-3. A New object form's fields stop 16px short of the divider.**
- Detail: The form column keeps its 702px and the divider stays at its right edge; the fields end 16px (the spacing token `--oi-spacing-l`) before it, on every step, as ARS_WebUI2_CRUD 3680:22606 lays it out.
- Applies to every New object form, New User and New Group.
- Source: designer, 17 Nov 2026. Built: kit `ARSNewObjectContent` (the form column's right padding).
- Example: [New AD User](#/users?dialog=create&type=AD+User), [New AD Group](#/groups?dialog=new-group)

## Buttons

**BTN-2. An icon-only button is square.** It is as wide as it is tall, never stretched or squeezed.
- The Advanced filter Panel's two view buttons are 28px squares (`--oi-size-m`); the draft had them 36px wide.
- The table settings button in the right-most column head is a 32px square, like the rows' "…" buttons; the head cell's padding no longer squeezes it.
- Source: designer, 17 Nov 2026. Built: `iris-new` `AdvancedFilterPanel` (`.switchItem`), kit `TableHeadRow` (the action head cell takes the rows' 6px button inset).
- Example: [Users, filtered](#/users?filter=Tags~Security|Helpdesk;Location~Entra), open Filters; [Users table settings button](#/users)

## Tables

**TBL-1. The table settings menu lists the columns to show and their order.**
- Detail: The settings button in a list's right-most column head (ARS_Table_Config 3663:19416) opens a menu that starts with Edit width, a toggle that is off by default (TBL-2), then lists every column in the order they show, each with a checkbox to show or hide it and a drag handle to move it (Alt+Up and Alt+Down from the keyboard). It stays open while columns are ticked or moved, and the table follows at once. The first column always shows and stays first, and Actions, the right-most column, ends the list the same way: always shown, never moved.
- Figma's ARS_Table Menu (3663:20381) has Adjust columns and Add columns entries instead.
- Applies to the Users, Groups, Managed Units and Tree view lists, Favourites, the Memberships tabs and a group's members. The choices last while the page is open.
- Source: designer, 17 Nov 2026. Built: Iris `Menu` (`toggle` entries, `movable` checkbox entries and `onMove`, in `useMenuReorder`), kit `ColumnSettingsMenu` and `TableHeadRow` (`columnSettings`: `order`), `views/ListFilters/useColumnSettings.ts`.
- Example: [Users, table settings button in the last column head](#/users)

**TBL-2. Columns resize only while Edit width is on, and resizing never opens a gap.**
- Detail: With Edit width on, each edge between two columns shows a 2px grip and can be dragged, or moved with the arrow keys (8px a press, 40px with Shift). The column on one side grows by what the other loses, neither under 80px, so the row keeps its width. The table's fill column (Description; the last column while it is hidden) always stretches to fill the row, so dragging its edge resizes the column beside it. The last column's right edge, at Actions, doesn't move.
- Figma's ARS_Table Menu (3663:20381) has an Adjust columns entry instead of the toggle.
- Applies to every list with the table settings menu (TBL-1).
- Source: designer, 17 Nov 2026. Built: kit `TableHeadRow` (the grips, the two widths an edge changes, and the rules that size the head and every row).
- Example: [Users, table settings, Edit width](#/users)

**TBL-3. Column head icons are 16px.** The sort, filter and leading icons in a column head are 16px, a size down from the 20px they were.
- Source: designer, 17 Nov 2026. Built: kit `ARSSortableHeaderCell`.
- Example: [Users column heads](#/users)

**TBL-4. Table headings stay in place while the rows scroll.**
- Detail: The headings are fixed outside the row scroller, rather than sticky inside the scrolling content.
- Source: designer. Built: kit `TableHeadRow` and `TableRows`, Iris `DataTable`, and the table page layouts.
- Example: [Users, scroll the rows](#/users)

**TBL-5. A row whose primary field links to a destination opens that same destination.** The whole row is clickable and the primary link is blue.
- Detail: The primary link is blue by default. The whole row is clickable and shows a hover state; checkboxes, menus, tag actions and dragging keep their own behaviour. Placeholder links are excluded from row navigation.
- Source: designer. Built: Users, Groups, Tree view, Favourites and Managed Units lists; group members and memberships; user Memberships and Roles; Insights tables.
- Example: [Users](#/users), [Groups](#/groups), [Managed Units](#/management-units), [Group Memberships](#/tree/o1d-builtin/o1d-builtin-o1?tab=memberships)
