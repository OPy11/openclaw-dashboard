import { NextResponse } from "next/server";
import { readWorkspaceJson } from "@/lib/workspace";

interface RevenueSource {
  name: string;
  amount: number;
  type: string;
}

interface Revenue {
  currentMRR: number;
  monthlyBurn: number;
  net: number;
  runway: number;
  lastUpdated: string;
  sources: RevenueSource[];
}

export async function GET() {
  try {
    const revenue = await readWorkspaceJson<Revenue>("state/revenue.json");

    if (!revenue) {
      return NextResponse.json({
        currentMRR: 0,
        monthlyBurn: 0,
        net: 0,
        runway: 0,
        lastUpdated: null,
        sources: [],
      });
    }

    return NextResponse.json(revenue);
  } catch {
    return NextResponse.json({
      currentMRR: 0,
      monthlyBurn: 0,
      net: 0,
      runway: 0,
      lastUpdated: null,
      sources: [],
    });
  }
}
