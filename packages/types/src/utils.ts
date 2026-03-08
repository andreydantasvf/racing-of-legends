/**
 * Converts Date fields to string recursively, mirroring JSON serialization.
 * Use in the API to verify that DTOs match shared types after serialization.
 *
 * @example
 * type _Check = AssertExtends<SerializeDTO<UserResponseDto>, User>;
 */
export type SerializeDTO<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends Date | null
      ? string | null
      : T[K] extends object
        ? SerializeDTO<T[K]>
        : T[K];
};

/**
 * Compile-time assertion that T extends U.
 * If T does not extend U, this produces a type error.
 *
 * @example
 * type _Check = AssertExtends<SerializeDTO<UserResponseDto>, User>;
 */
export type AssertExtends<T extends U, U> = T;
