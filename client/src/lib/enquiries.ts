export const enquiryTopics = {
  play: "Playing or trying blind cricket",
  volunteer: "Volunteering",
  sponsor: "Sponsorship or support",
  team: "The State Team",
  programs: "Programs and community sessions",
  other: "Something else",
};

export function topicFromSearch(search: string) {
  const key = new URLSearchParams(search).get("topic");
  return Object.entries(enquiryTopics).find(([id]) => id === key)?.[1] ?? "";
}
