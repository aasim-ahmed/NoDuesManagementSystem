// Student "branch" and staff "department" are free strings; normalise before comparing
// so "Electronics & Communication" and "Electronics and Communication" match.
export const normalizeDept = (value = "") =>
    String(value).toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ").trim();

export const sameDept = (a, b) => normalizeDept(a) === normalizeDept(b);

export const deptRegex = (value) => {
    const words = normalizeDept(value).split(" ").map((w) =>
        w === "and" ? "(and|&)" : w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    return new RegExp(`^\\s*${words.join("\\s+")}\\s*$`, "i");
};
