
import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import { getCurrentUser, requireRole } from "@/utils/auth";
import User from "@/models/user.model";
import Blog from "@/models/blog.model";
import Meeting from "@/models/meeting.model";
import QuarterEvent from "@/models/quarterEvent.model";
import Baptism from "@/models/baptism.model";
import Commit from "@/models/commit.model";
import Contact from "@/models/contact.model";
import Counselling from "@/models/counselling.model";
import NewToChurch from "@/models/newToChurch.model";
import PrayerRequest from "@/models/prayerRequest.model";
import Recommit from "@/models/recommit.model";
import Serve from "@/models/serve.model";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

interface SearchResult {
  id: string;
  title: string;
  description: string;
  href: string;
  group: string;
  kind: "page" | "record";
  date?: string;
}

const navigationItems: SearchResult[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    description: "Church administration overview",
    href: "/admin",
    group: "Navigation",
    kind: "page",
  },
  {
    id: "administrators",
    title: "Administrators",
    description: "Manage church administrators",
    href: "/admin/administrators",
    group: "Navigation",
    kind: "page",
  },
  {
    id: "blog",
    title: "Blog",
    description: "Manage articles and blog posts",
    href: "/admin/blog",
    group: "Navigation",
    kind: "page",
  },
  {
    id: "events",
    title: "Events",
    description: "Manage meetings and church events",
    href: "/admin/events",
    group: "Navigation",
    kind: "page",
  },
  {
    id: "gallery",
    title: "Gallery",
    description: "Manage church photos and media",
    href: "/admin/gallery",
    group: "Navigation",
    kind: "page",
  },
  {
    id: "profile",
    title: "My Profile",
    description: "Manage your profile and security",
    href: "/admin/profile",
    group: "Navigation",
    kind: "page",
  },
  {
    id: "forms",
    title: "Forms",
    description: "View church form submissions",
    href: "/admin/forms",
    group: "Navigation",
    kind: "page",
  },
  {
    id: "form-baptism",
    title: "Baptism",
    description: "Baptism applications",
    href: "/admin/forms/baptism",
    group: "Forms",
    kind: "page",
  },
  {
    id: "form-commit",
    title: "Commit to Christ",
    description: "Commitment submissions",
    href: "/admin/forms/commit-to-christ",
    group: "Forms",
    kind: "page",
  },
  {
    id: "form-contact",
    title: "Contact",
    description: "General contact enquiries",
    href: "/admin/forms/contact",
    group: "Forms",
    kind: "page",
  },
  {
    id: "form-counselling",
    title: "Counselling",
    description: "Counselling requests",
    href: "/admin/forms/counselling",
    group: "Forms",
    kind: "page",
  },
  {
    id: "form-new",
    title: "New to GCC",
    description: "First-time visitor submissions",
    href: "/admin/forms/new-to-gcc",
    group: "Forms",
    kind: "page",
  },
  {
    id: "form-prayer",
    title: "Prayer Requests",
    description: "Prayer requests from the church",
    href: "/admin/forms/prayer-requests",
    group: "Forms",
    kind: "page",
  },
  {
    id: "form-recommit",
    title: "Recommit to Christ",
    description: "Recommitment submissions",
    href: "/admin/forms/recommit-to-christ",
    group: "Forms",
    kind: "page",
  },
  {
    id: "form-serve",
    title: "Start Serving",
    description: "Volunteer and ministry applications",
    href: "/admin/forms/start-serving",
    group: "Forms",
    kind: "page",
  },
];

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const authError = requireRole(currentUser, ["admin"]);
    if (authError) return authError;

    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    if (query.length < 2) {
      return NextResponse.json({
        success: true,
        results: [],
      });
    }

    if (query.length > 100) {
      return NextResponse.json(
        { success: false, message: "Search query is too long." },
        { status: 400 }
      );
    }

    await dbConnect();

    const regex = new RegExp(escapeRegex(query), "i");

    const navigationResults = navigationItems.filter((item) =>
      `${item.title} ${item.description} ${item.group}`.match(regex)
    );

    const recordResults: SearchResult[] = [];

    const addResults = (
      records: any[],
      group: string,
      href: string,
      getTitle: (record: any) => string,
      getDescription: (record: any) => string
    ) => {
      for (const record of records) {
        recordResults.push({
          id: `${group}-${record._id.toString()}`,
          title: getTitle(record),
          description: getDescription(record),
          href,
          group,
          kind: "record",
          date: record.createdAt
            ? new Date(record.createdAt).toISOString()
            : undefined,
        });
      }
    };

    const [
      administrators,
      blogs,
      meetings,
      events,
      baptisms,
      commitments,
      contacts,
      counselling,
      newVisitors,
      prayerRequests,
      recommitments,
      serving,
    ] = await Promise.all([
      User.find({
        isDeleted: false,
        role: "admin",
        $or: [
          { fname: regex },
          { lname: regex },
          { email: regex },
        ],
      })
        .select("fname lname email createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Blog.find({
        $or: [
          { title: regex },
          { excerpt: regex },
          { category: regex },
        ],
      })
        .select("title excerpt category createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Meeting.find({
        $or: [
          { title: regex },
          { description: regex },
          { category: regex },
          { location: regex },
        ],
      })
        .select("title description category location createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      QuarterEvent.find({
        $or: [
          { title: regex },
          { description: regex },
          { category: regex },
          { location: regex },
        ],
      })
        .select("title description category location date createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Baptism.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { phone: regex },
          { reason: regex },
        ],
      })
        .select("fullname email status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Commit.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { phone: regex },
          { reason: regex },
        ],
      })
        .select("fullname email status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Contact.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { subject: regex },
          { topic: regex },
        ],
      })
        .select("fullname subject topic status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Counselling.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { phone: regex },
          { support: regex },
        ],
      })
        .select("fullname status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      NewToChurch.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { phone: regex },
          { interest: regex },
        ],
      })
        .select("fullname interest status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      PrayerRequest.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { phone: regex },
          { request: regex },
        ],
      })
        .select("fullname status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Recommit.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { phone: regex },
          { support: regex },
        ],
      })
        .select("fullname status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),

      Serve.find({
        $or: [
          { fullname: regex },
          { email: regex },
          { phone: regex },
          { interest: regex },
          { reason: regex },
        ],
      })
        .select("fullname interest status createdAt")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),
    ]);

    addResults(
      administrators,
      "Administrators",
      "/admin/administrators",
      (record) => `${record.fname} ${record.lname}`,
      (record) => record.email
    );

    addResults(
      blogs,
      "Blog",
      "/admin/blog",
      (record) => record.title,
      (record) => record.category || "Blog post"
    );

    addResults(
      meetings,
      "Events",
      "/admin/events",
      (record) => record.title,
      (record) =>
        [record.category, record.location].filter(Boolean).join(" · ") ||
        "Church meeting"
    );

    addResults(
      events,
      "Events",
      "/admin/events",
      (record) => record.title,
      (record) =>
        [record.category, record.location].filter(Boolean).join(" · ") ||
        "Church event"
    );

    addResults(
      baptisms,
      "Baptism",
      "/admin/forms/baptism",
      (record) => record.fullname,
      (record) => `Baptism application · ${record.status}`
    );

    addResults(
      commitments,
      "Commit to Christ",
      "/admin/forms/commit-to-christ",
      (record) => record.fullname,
      (record) => `Commitment submission · ${record.status}`
    );

    addResults(
      contacts,
      "Contact",
      "/admin/forms/contact",
      (record) => record.fullname,
      (record) =>
        [record.topic, record.subject, record.status]
          .filter(Boolean)
          .join(" · ")
    );

    addResults(
      counselling,
      "Counselling",
      "/admin/forms/counselling",
      (record) => record.fullname,
      (record) => `Counselling request · ${record.status}`
    );

    addResults(
      newVisitors,
      "New to GCC",
      "/admin/forms/new-to-gcc",
      (record) => record.fullname,
      (record) =>
        [record.interest, record.status].filter(Boolean).join(" · ")
    );

    addResults(
      prayerRequests,
      "Prayer Requests",
      "/admin/forms/prayer-requests",
      (record) => record.fullname,
      (record) => `Prayer request · ${record.status}`
    );

    addResults(
      recommitments,
      "Recommit to Christ",
      "/admin/forms/recommit-to-christ",
      (record) => record.fullname,
      (record) => `Recommitment · ${record.status}`
    );

    addResults(
      serving,
      "Start Serving",
      "/admin/forms/start-serving",
      (record) => record.fullname,
      (record) =>
        [record.interest, record.status].filter(Boolean).join(" · ")
    );

    const results = [
      ...navigationResults,
      ...recordResults,
    ].slice(0, 15);

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error("ADMIN GLOBAL SEARCH ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Unable to complete search." },
      { status: 500 }
    );
  }
}
