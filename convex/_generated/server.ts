/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Stub for Convex generated server functions.
 * Run `npx convex dev` to generate real types from your schema.
 */
import {
  QueryCtx as GenericQueryCtx,
  MutationCtx as GenericMutationCtx,
  ActionCtx as GenericActionCtx,
} from "convex/server";
import { DataModel } from "./dataModel";

export type QueryCtx = GenericQueryCtx<DataModel>;
export type MutationCtx = GenericMutationCtx<DataModel>;
export type ActionCtx = GenericActionCtx<DataModel>;

type FunctionDef = {
  args: any;
  handler: (ctx: any, args: any) => any;
};

export function query(fn: FunctionDef): any {
  return fn;
}

export function mutation(fn: FunctionDef): any {
  return fn;
}

export function internalMutation(fn: FunctionDef): any {
  return fn;
}

export function action(fn: FunctionDef): any {
  return fn;
}

export function internalQuery(fn: FunctionDef): any {
  return fn;
}

export function internalAction(fn: FunctionDef): any {
  return fn;
}
