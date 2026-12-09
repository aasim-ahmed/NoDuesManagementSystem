import Faculty from "../models/facultyModel.js";

export const ITEM_KEYS = ["assignment", "labManual", "presentation"];
const norm = (s) => String(s ?? "").trim().toUpperCase();

/** Faculty teaching a given semester + section, with only the matching teaching rows. */
export const facultyForClass = async (semester, section) => {
    const list = await Faculty.find({ "teachingDetails.semester": Number(semester) }).select("-password -photo");
    return list
        .map((f) => ({
            faculty: f,
            details: f.teachingDetails.filter((d) => Number(d.semester) === Number(semester) && norm(d.section) === norm(section)),
        }))
        .filter((x) => x.details.length);
};

/**
 * Builds a per-subject dues summary for a student from the subjects that faculty
 * have registered for the student's semester/section, plus the overall state.
 */
export const buildSummary = (student, classFaculty) => {
    const submissions = student.submissions instanceof Map
        ? Object.fromEntries(student.submissions)
        : (student.submissions || {});

    const subjectMap = new Map();
    classFaculty.forEach(({ faculty, details }) =>
        details.forEach((d) => {
            if (!subjectMap.has(d.subject)) {
                subjectMap.set(d.subject, { subject: d.subject, faculty: `${faculty.firstName} ${faculty.lastName}`, facultyId: faculty._id });
            }
        })
    );

    const subjects = [...subjectMap.values()].map((s) => {
        const sub = submissions[s.subject] || {};
        const items = Object.fromEntries(ITEM_KEYS.map((k) => [k, sub[k] && sub[k] !== "Not Submitted" ? sub[k] : "Pending"]));
        const values = Object.values(items);
        const status = values.every((v) => v === "Approved") ? "Cleared"
            : values.some((v) => v === "Rejected") ? "Rejected" : "Pending";
        return { ...s, items, status };
    });

    const totalItems = subjects.length * ITEM_KEYS.length;
    const approvedItems = subjects.reduce((n, s) => n + Object.values(s.items).filter((v) => v === "Approved").length, 0);
    const rejectedItems = subjects.reduce((n, s) => n + Object.values(s.items).filter((v) => v === "Rejected").length, 0);

    const overall = subjects.length === 0 ? "No Subjects"
        : approvedItems === totalItems ? "Ready"
        : rejectedItems > 0 ? "Has Rejections" : "In Progress";

    return {
        subjects,
        totals: { subjects: subjects.length, totalItems, approvedItems, rejectedItems, pendingItems: totalItems - approvedItems - rejectedItems },
        progress: totalItems ? Math.round((approvedItems / totalItems) * 100) : 0,
        overall,
        eligibleForClearance: overall === "Ready",
    };
};

/** Summaries for many students with a single Faculty query. */
export const buildSummaries = async (students) => {
    const all = await Faculty.find({}).select("firstName lastName teachingDetails");
    return students.map((st) => {
        const classFaculty = all
            .map((f) => ({ faculty: f, details: f.teachingDetails.filter((d) => Number(d.semester) === Number(st.semester) && norm(d.section) === norm(st.section)) }))
            .filter((x) => x.details.length);
        return buildSummary(st, classFaculty);
    });
};
