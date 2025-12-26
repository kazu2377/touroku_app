import { add } from "@/lib/calculator";
import { createClient } from "@/lib/supabase/server";
import { describe, expect, it, vi } from "vitest";
import { sendMagicLink } from "./auth";

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: {
      signInWithOtp: vi.fn(),
    },
  })),
}));

const makeFormData = (value: string | null) => {
  const formData = new FormData();
  if (value !== null) {
    formData.set("email", value);
  }
  return formData;
};

describe("sendMagicLink", () => {
  it("メール未入力なら Supabase を呼ばずに早期返却する", async () => {
    const result = await sendMagicLink(undefined, makeFormData("   "));
    expect(result).toEqual({ message: "メールアドレスを入力してください。" });

    const createClientMock = vi.mocked(createClient);
    expect(createClientMock).not.toHaveBeenCalled();
  });
});

// calculator.ts をモックする場合
vi.mock("@/lib/calculator", () => ({
  add: vi.fn(() => 4),
  sub: vi.fn(() => 4),
  mul: vi.fn(() => 4),
  div: vi.fn(() => 4),
}));

//四則演算のテストコード
describe("四則演算", () => {
  it("足し算", async () => {
    expect(add(3, 5)).toBe(4);

    // const addadd = vi.mocked(add);
    // expect(addadd).not.toHaveBeenCalled();
  });

  it("引き算", async () => {
    expect(5 - 3).toBe(2);
  });

  it("掛け算", async () => {
    expect(3 * 4).toBe(12);
  });

  it("割り算", async () => {
    expect(10 / 2).toBe(5);
  });
});
