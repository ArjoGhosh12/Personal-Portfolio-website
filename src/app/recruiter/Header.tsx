import { chapters } from "../data";
import { ContactLink, MenuButton, RecruiterNavigation } from "./Navigation";

export default function Header({
  sections,
}: {
  sections: Record<string, string>;
}) {
  // Keep the order in the server tree. The floating assistant belongs to the page.
  return (
    <RecruiterNavigation sections={sections} labels={chapters.slice(0, -1)}>
      <div className="tools">
        <ContactLink id={sections.Contact} />
        <MenuButton />
      </div>
    </RecruiterNavigation>
  );
}
