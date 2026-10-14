import { describe, it, expect } from "vitest";
import { validators } from "@/utils/validators";
import { detectIdentifierType, evaluatePasswordStrength } from "@/features/auth/utils/authHelpers";
import { APP_CONSTANTS } from "@/constants/appConstants";

describe("Frontend Auth Workflow Tests (Mirrors Backend 6 Problems)", () => {
  // ============================================================
  // PROBLEM 1: Strict Email Validation
  // ============================================================
  describe("Problem 1: Strict Email Validation", () => {
    const validEmails = [
      "user@example.com",
      "john.doe@company.org",
      "support@samvox.net",
      "student@university.edu",
      "dev@startup.io",
      "admin@portal.co.in",
      "alex@agency.design",
      "contact@agency.team",
      "hello@service.email",
    ];

    const invalidEmails = [
      "abc@abc.abc", // Fake/unrecognized generic TLD
      "plainaddress",
      "@missinguser.com",
      "missingdomain@",
      "user@domain",
      "user@domain.c", // TLD too short (<2 chars)
      "user@@domain.com",
      "   ",
      "",
      null,
    ];

    validEmails.forEach((email) => {
      it(`accepts valid email: ${email}`, () => {
        const result = validators.validateEmail(email);
        expect(result.isValid).toBe(true);
        expect(result.error).toBeUndefined();
      });
    });

    invalidEmails.forEach((email) => {
      it(`rejects invalid/fake email: ${email}`, () => {
        const result = validators.validateEmail(email);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    it("detectIdentifierType identifies valid email vs username correctly", () => {
      expect(detectIdentifierType("user@example.com")).toBe("email");
      expect(detectIdentifierType("abc@abc.abc")).toBe("username"); // Rejects fake email as non-email
      expect(detectIdentifierType("rajesh_roshan")).toBe("username");
    });
  });

  // ============================================================
  // PROBLEM 2: Password Complexity (8-16 chars, mix of alphabet, number, special char)
  // ============================================================
  describe("Problem 2: Password Complexity & Constants Bounds", () => {
    it("ensures APP_CONSTANTS.AUTH.PASSWORD_MAX_LENGTH is 16", () => {
      expect(APP_CONSTANTS.AUTH.PASSWORD_MAX_LENGTH).toBe(16);
      expect(APP_CONSTANTS.AUTH.PASSWORD_MIN_LENGTH).toBe(8);
    });

    const validPasswords = [
      "Password123!",
      "Secure#2026",
      "Abcdef1@",
      "Xy9$kL2mQ",
      "P@ssw0rd16Chars!",
    ];

    const invalidPasswords = [
      "short1!",                      // < 8 chars
      "ThisIsWayTooLongPassword123!@", // > 16 chars
      "passwordwithoutnumbers!",       // no numbers
      "PASSWORDWITHOUTNUMBERS!",       // no numbers
      "Password12345678",              // no special char
      "1234567890!@#$%",               // no letters
      "lowercase12345678",             // no special char
      "",                              // empty
      null,
    ];

    validPasswords.forEach((pw) => {
      it(`accepts compliant password: ${pw}`, () => {
        const result = validators.validatePassword(pw);
        expect(result.isValid).toBe(true);
      });
    });

    invalidPasswords.forEach((pw) => {
      it(`rejects non-compliant password: ${pw}`, () => {
        const result = validators.validatePassword(pw);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    it("evaluates password strength based on 8-16 bounds", () => {
      expect(evaluatePasswordStrength("Pass123!").hasMinLength).toBe(true);
      expect(evaluatePasswordStrength("ThisIsWayTooLong123!").hasMinLength).toBe(false);
    });
  });

  // ============================================================
  // PROBLEM 4: OTP Validation
  // ============================================================
  describe("Problem 4: 6-Digit OTP Validation", () => {
    it("accepts exactly 6 numeric digits", () => {
      expect(validators.validateOtp("123456").isValid).toBe(true);
      expect(validators.validateOtp("999999").isValid).toBe(true);
    });

    it("rejects non-6-digit or non-numeric OTPs", () => {
      expect(validators.validateOtp("12345").isValid).toBe(false);
      expect(validators.validateOtp("1234567").isValid).toBe(false);
      expect(validators.validateOtp("12345a").isValid).toBe(false);
      expect(validators.validateOtp("abcdef").isValid).toBe(false);
      expect(validators.validateOtp("").isValid).toBe(false);
    });
  });

  // ============================================================
  // MANDATORY FULL NAME VALIDATION
  // ============================================================
  describe("Mandatory Full Name Validation", () => {
    it("accepts valid full names (2-50 chars)", () => {
      expect(validators.validateName("Rajesh Roshan").isValid).toBe(true);
      expect(validators.validateName("Al").isValid).toBe(true);
    });

    it("rejects missing or too short full name (<2 chars)", () => {
      expect(validators.validateName("").isValid).toBe(false);
      expect(validators.validateName(" ").isValid).toBe(false);
      expect(validators.validateName("A").isValid).toBe(false);
      expect(validators.validateName(null).isValid).toBe(false);
    });
  });
});
