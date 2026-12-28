// Separate from the published resource count. The original briefs remain available.
export const NARRATED_COURSES = [
  { briefId: "african-american", title: "African American and Black Minnesotans", summary: "Follow Aunt Jo’s story and consider who gets heard when a family makes a decision.", chapters: 6, duration: "34:45" },
  { briefId: "hmong", title: "Hmong Minnesotans", summary: "Explore everyday choices about language, family participation and who speaks for a person.", chapters: 6, duration: "18:28" },
  { briefId: "somali", title: "Somali Minnesotans", summary: "Meet Yusuf, Sahra and Amina. Consider how an appointment, a poem and a delivery route shape what you ask next.", chapters: 6, duration: "24:20" },
  { briefId: "minnesota", title: "Minnesota culture", summary: "What have you learned to consider polite? Explore Minnesota Nice, belonging and the assumptions we bring to a conversation.", chapters: 7, duration: "28:19" },
  { briefId: "mexican", title: "Mexican American Minnesotans", summary: "Follow six stories about place, identity, community, contributions, access and the service decisions that shape participation.", chapters: 6, duration: "10:04" },
  { briefId: "rural", title: "Rural and Greater Minnesota (place, not a race)", summary: "Consider how travel, communication and local relationships affect a person’s choices when arranging services.", chapters: 6, duration: "20:26" },
  { briefId: "american", title: "Racism and Anti-Racism", summary: "Recognize bias and microaggressions, practice responding as a bystander and examine decisions that affect staff and Minnesotans using services.", chapters: 18, duration: "22:27" },
].map((entry) => {
  const slug = entry.briefId === "american" ? "racism-and-anti-racism" : entry.briefId === "mexican" ? "mexican-american-minnesotans" : entry.briefId;
  return { ...entry, slug, href: "/learning/" + slug + "/index.html" };
});

export function narratedCourse(briefId: string) {
  return NARRATED_COURSES.find((entry) => entry.briefId === briefId);
}

function searchText(s: string) {
  return s.toLowerCase().replace(/anti[\s-]+racism/g, "antiracism").replace(/[^a-z0-9]+/g, " ").trim();
}

export function narratedCoursesFor(query = "") {
  const words = searchText(query).split(" ");
  return NARRATED_COURSES.filter((entry) => {
    const text = searchText(entry.title + " " + entry.summary + (entry.briefId === "american" ? " American culture" : ""));
    return words.every((word) => text.includes(word));
  });
}
