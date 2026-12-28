import { NARRATED_COURSES } from "@/lib/learning/narrated-courses";

type Props = { courses?: readonly (typeof NARRATED_COURSES)[number][] };

export function NarratedCourses({ courses = NARRATED_COURSES }: Props) {
  if (!courses.length) return null;
  return (
    <section id="narrated-courses" aria-labelledby="narrated-title">
      <h2 id="narrated-title">Narrated courses</h2>
      <p className="reading">Listen or read at your own pace. Choose a chapter to explore a decision you might face in your work.</p>
      <ul className="cards learning-cards">
        {courses.map(course => (
          <li className="card" key={course.slug}>
            <h3><a href={course.href}>{course.title}</a></h3>
            <p>{course.summary}</p>
            <span className="meta">{course.chapters} chapters · {course.duration}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
