
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model User
 * 
 */
export type User = $Result.DefaultSelection<Prisma.$UserPayload>
/**
 * Model Role
 * 
 */
export type Role = $Result.DefaultSelection<Prisma.$RolePayload>
/**
 * Model Permission
 * 
 */
export type Permission = $Result.DefaultSelection<Prisma.$PermissionPayload>
/**
 * Model SavedQuery
 * 
 */
export type SavedQuery = $Result.DefaultSelection<Prisma.$SavedQueryPayload>
/**
 * Model QueryLog
 * 
 */
export type QueryLog = $Result.DefaultSelection<Prisma.$QueryLogPayload>
/**
 * Model Export
 * 
 */
export type Export = $Result.DefaultSelection<Prisma.$ExportPayload>
/**
 * Model QBTable
 * 
 */
export type QBTable = $Result.DefaultSelection<Prisma.$QBTablePayload>
/**
 * Model QBColumn
 * 
 */
export type QBColumn = $Result.DefaultSelection<Prisma.$QBColumnPayload>
/**
 * Model QBRelationship
 * 
 */
export type QBRelationship = $Result.DefaultSelection<Prisma.$QBRelationshipPayload>

/**
 * Enums
 */
export namespace $Enums {
  export const PermissionAction: {
  READ: 'READ',
  EXPORT: 'EXPORT'
};

export type PermissionAction = (typeof PermissionAction)[keyof typeof PermissionAction]


export const ExportFormat: {
  CSV: 'CSV',
  XLSX: 'XLSX'
};

export type ExportFormat = (typeof ExportFormat)[keyof typeof ExportFormat]


export const RelationshipType: {
  ONE_TO_ONE: 'ONE_TO_ONE',
  ONE_TO_MANY: 'ONE_TO_MANY',
  MANY_TO_ONE: 'MANY_TO_ONE',
  MANY_TO_MANY: 'MANY_TO_MANY'
};

export type RelationshipType = (typeof RelationshipType)[keyof typeof RelationshipType]

}

export type PermissionAction = $Enums.PermissionAction

export const PermissionAction: typeof $Enums.PermissionAction

export type ExportFormat = $Enums.ExportFormat

export const ExportFormat: typeof $Enums.ExportFormat

export type RelationshipType = $Enums.RelationshipType

export const RelationshipType: typeof $Enums.RelationshipType

/**
 * ##  Prisma Client ʲˢ
 * 
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
 * ```
 *
 * 
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   * 
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   *
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): void;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

  /**
   * Add a middleware
   * @deprecated since 4.16.0. For new code, prefer client extensions instead.
   * @see https://pris.ly/d/extensions
   */
  $use(cb: Prisma.Middleware): void

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb, ExtArgs>

      /**
   * `prisma.user`: Exposes CRUD operations for the **User** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Users
    * const users = await prisma.user.findMany()
    * ```
    */
  get user(): Prisma.UserDelegate<ExtArgs>;

  /**
   * `prisma.role`: Exposes CRUD operations for the **Role** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Roles
    * const roles = await prisma.role.findMany()
    * ```
    */
  get role(): Prisma.RoleDelegate<ExtArgs>;

  /**
   * `prisma.permission`: Exposes CRUD operations for the **Permission** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Permissions
    * const permissions = await prisma.permission.findMany()
    * ```
    */
  get permission(): Prisma.PermissionDelegate<ExtArgs>;

  /**
   * `prisma.savedQuery`: Exposes CRUD operations for the **SavedQuery** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more SavedQueries
    * const savedQueries = await prisma.savedQuery.findMany()
    * ```
    */
  get savedQuery(): Prisma.SavedQueryDelegate<ExtArgs>;

  /**
   * `prisma.queryLog`: Exposes CRUD operations for the **QueryLog** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more QueryLogs
    * const queryLogs = await prisma.queryLog.findMany()
    * ```
    */
  get queryLog(): Prisma.QueryLogDelegate<ExtArgs>;

  /**
   * `prisma.export`: Exposes CRUD operations for the **Export** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Exports
    * const exports = await prisma.export.findMany()
    * ```
    */
  get export(): Prisma.ExportDelegate<ExtArgs>;

  /**
   * `prisma.qBTable`: Exposes CRUD operations for the **QBTable** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more QBTables
    * const qBTables = await prisma.qBTable.findMany()
    * ```
    */
  get qBTable(): Prisma.QBTableDelegate<ExtArgs>;

  /**
   * `prisma.qBColumn`: Exposes CRUD operations for the **QBColumn** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more QBColumns
    * const qBColumns = await prisma.qBColumn.findMany()
    * ```
    */
  get qBColumn(): Prisma.QBColumnDelegate<ExtArgs>;

  /**
   * `prisma.qBRelationship`: Exposes CRUD operations for the **QBRelationship** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more QBRelationships
    * const qBRelationships = await prisma.qBRelationship.findMany()
    * ```
    */
  get qBRelationship(): Prisma.QBRelationshipDelegate<ExtArgs>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError
  export import NotFoundError = runtime.NotFoundError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics 
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 5.22.0
   * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion 

  /**
   * Utility Types
   */


  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? K : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    User: 'User',
    Role: 'Role',
    Permission: 'Permission',
    SavedQuery: 'SavedQuery',
    QueryLog: 'QueryLog',
    Export: 'Export',
    QBTable: 'QBTable',
    QBColumn: 'QBColumn',
    QBRelationship: 'QBRelationship'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb extends $Utils.Fn<{extArgs: $Extensions.InternalArgs, clientOptions: PrismaClientOptions }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], this['params']['clientOptions']>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, ClientOptions = {}> = {
    meta: {
      modelProps: "user" | "role" | "permission" | "savedQuery" | "queryLog" | "export" | "qBTable" | "qBColumn" | "qBRelationship"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      User: {
        payload: Prisma.$UserPayload<ExtArgs>
        fields: Prisma.UserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findFirst: {
            args: Prisma.UserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findMany: {
            args: Prisma.UserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          create: {
            args: Prisma.UserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          createMany: {
            args: Prisma.UserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          delete: {
            args: Prisma.UserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          update: {
            args: Prisma.UserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          deleteMany: {
            args: Prisma.UserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.UserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          aggregate: {
            args: Prisma.UserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUser>
          }
          groupBy: {
            args: Prisma.UserGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserCountArgs<ExtArgs>
            result: $Utils.Optional<UserCountAggregateOutputType> | number
          }
        }
      }
      Role: {
        payload: Prisma.$RolePayload<ExtArgs>
        fields: Prisma.RoleFieldRefs
        operations: {
          findUnique: {
            args: Prisma.RoleFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.RoleFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>
          }
          findFirst: {
            args: Prisma.RoleFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.RoleFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>
          }
          findMany: {
            args: Prisma.RoleFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>[]
          }
          create: {
            args: Prisma.RoleCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>
          }
          createMany: {
            args: Prisma.RoleCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.RoleCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>[]
          }
          delete: {
            args: Prisma.RoleDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>
          }
          update: {
            args: Prisma.RoleUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>
          }
          deleteMany: {
            args: Prisma.RoleDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.RoleUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.RoleUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RolePayload>
          }
          aggregate: {
            args: Prisma.RoleAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateRole>
          }
          groupBy: {
            args: Prisma.RoleGroupByArgs<ExtArgs>
            result: $Utils.Optional<RoleGroupByOutputType>[]
          }
          count: {
            args: Prisma.RoleCountArgs<ExtArgs>
            result: $Utils.Optional<RoleCountAggregateOutputType> | number
          }
        }
      }
      Permission: {
        payload: Prisma.$PermissionPayload<ExtArgs>
        fields: Prisma.PermissionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PermissionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PermissionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>
          }
          findFirst: {
            args: Prisma.PermissionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PermissionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>
          }
          findMany: {
            args: Prisma.PermissionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>[]
          }
          create: {
            args: Prisma.PermissionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>
          }
          createMany: {
            args: Prisma.PermissionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PermissionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>[]
          }
          delete: {
            args: Prisma.PermissionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>
          }
          update: {
            args: Prisma.PermissionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>
          }
          deleteMany: {
            args: Prisma.PermissionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PermissionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.PermissionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PermissionPayload>
          }
          aggregate: {
            args: Prisma.PermissionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePermission>
          }
          groupBy: {
            args: Prisma.PermissionGroupByArgs<ExtArgs>
            result: $Utils.Optional<PermissionGroupByOutputType>[]
          }
          count: {
            args: Prisma.PermissionCountArgs<ExtArgs>
            result: $Utils.Optional<PermissionCountAggregateOutputType> | number
          }
        }
      }
      SavedQuery: {
        payload: Prisma.$SavedQueryPayload<ExtArgs>
        fields: Prisma.SavedQueryFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SavedQueryFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SavedQueryFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>
          }
          findFirst: {
            args: Prisma.SavedQueryFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SavedQueryFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>
          }
          findMany: {
            args: Prisma.SavedQueryFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>[]
          }
          create: {
            args: Prisma.SavedQueryCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>
          }
          createMany: {
            args: Prisma.SavedQueryCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SavedQueryCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>[]
          }
          delete: {
            args: Prisma.SavedQueryDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>
          }
          update: {
            args: Prisma.SavedQueryUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>
          }
          deleteMany: {
            args: Prisma.SavedQueryDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SavedQueryUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.SavedQueryUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SavedQueryPayload>
          }
          aggregate: {
            args: Prisma.SavedQueryAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSavedQuery>
          }
          groupBy: {
            args: Prisma.SavedQueryGroupByArgs<ExtArgs>
            result: $Utils.Optional<SavedQueryGroupByOutputType>[]
          }
          count: {
            args: Prisma.SavedQueryCountArgs<ExtArgs>
            result: $Utils.Optional<SavedQueryCountAggregateOutputType> | number
          }
        }
      }
      QueryLog: {
        payload: Prisma.$QueryLogPayload<ExtArgs>
        fields: Prisma.QueryLogFieldRefs
        operations: {
          findUnique: {
            args: Prisma.QueryLogFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.QueryLogFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>
          }
          findFirst: {
            args: Prisma.QueryLogFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.QueryLogFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>
          }
          findMany: {
            args: Prisma.QueryLogFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>[]
          }
          create: {
            args: Prisma.QueryLogCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>
          }
          createMany: {
            args: Prisma.QueryLogCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.QueryLogCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>[]
          }
          delete: {
            args: Prisma.QueryLogDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>
          }
          update: {
            args: Prisma.QueryLogUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>
          }
          deleteMany: {
            args: Prisma.QueryLogDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.QueryLogUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.QueryLogUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QueryLogPayload>
          }
          aggregate: {
            args: Prisma.QueryLogAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateQueryLog>
          }
          groupBy: {
            args: Prisma.QueryLogGroupByArgs<ExtArgs>
            result: $Utils.Optional<QueryLogGroupByOutputType>[]
          }
          count: {
            args: Prisma.QueryLogCountArgs<ExtArgs>
            result: $Utils.Optional<QueryLogCountAggregateOutputType> | number
          }
        }
      }
      Export: {
        payload: Prisma.$ExportPayload<ExtArgs>
        fields: Prisma.ExportFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ExportFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ExportFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>
          }
          findFirst: {
            args: Prisma.ExportFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ExportFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>
          }
          findMany: {
            args: Prisma.ExportFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>[]
          }
          create: {
            args: Prisma.ExportCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>
          }
          createMany: {
            args: Prisma.ExportCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ExportCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>[]
          }
          delete: {
            args: Prisma.ExportDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>
          }
          update: {
            args: Prisma.ExportUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>
          }
          deleteMany: {
            args: Prisma.ExportDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ExportUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.ExportUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExportPayload>
          }
          aggregate: {
            args: Prisma.ExportAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateExport>
          }
          groupBy: {
            args: Prisma.ExportGroupByArgs<ExtArgs>
            result: $Utils.Optional<ExportGroupByOutputType>[]
          }
          count: {
            args: Prisma.ExportCountArgs<ExtArgs>
            result: $Utils.Optional<ExportCountAggregateOutputType> | number
          }
        }
      }
      QBTable: {
        payload: Prisma.$QBTablePayload<ExtArgs>
        fields: Prisma.QBTableFieldRefs
        operations: {
          findUnique: {
            args: Prisma.QBTableFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.QBTableFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>
          }
          findFirst: {
            args: Prisma.QBTableFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.QBTableFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>
          }
          findMany: {
            args: Prisma.QBTableFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>[]
          }
          create: {
            args: Prisma.QBTableCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>
          }
          createMany: {
            args: Prisma.QBTableCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.QBTableCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>[]
          }
          delete: {
            args: Prisma.QBTableDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>
          }
          update: {
            args: Prisma.QBTableUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>
          }
          deleteMany: {
            args: Prisma.QBTableDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.QBTableUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.QBTableUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBTablePayload>
          }
          aggregate: {
            args: Prisma.QBTableAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateQBTable>
          }
          groupBy: {
            args: Prisma.QBTableGroupByArgs<ExtArgs>
            result: $Utils.Optional<QBTableGroupByOutputType>[]
          }
          count: {
            args: Prisma.QBTableCountArgs<ExtArgs>
            result: $Utils.Optional<QBTableCountAggregateOutputType> | number
          }
        }
      }
      QBColumn: {
        payload: Prisma.$QBColumnPayload<ExtArgs>
        fields: Prisma.QBColumnFieldRefs
        operations: {
          findUnique: {
            args: Prisma.QBColumnFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.QBColumnFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>
          }
          findFirst: {
            args: Prisma.QBColumnFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.QBColumnFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>
          }
          findMany: {
            args: Prisma.QBColumnFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>[]
          }
          create: {
            args: Prisma.QBColumnCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>
          }
          createMany: {
            args: Prisma.QBColumnCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.QBColumnCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>[]
          }
          delete: {
            args: Prisma.QBColumnDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>
          }
          update: {
            args: Prisma.QBColumnUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>
          }
          deleteMany: {
            args: Prisma.QBColumnDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.QBColumnUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.QBColumnUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBColumnPayload>
          }
          aggregate: {
            args: Prisma.QBColumnAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateQBColumn>
          }
          groupBy: {
            args: Prisma.QBColumnGroupByArgs<ExtArgs>
            result: $Utils.Optional<QBColumnGroupByOutputType>[]
          }
          count: {
            args: Prisma.QBColumnCountArgs<ExtArgs>
            result: $Utils.Optional<QBColumnCountAggregateOutputType> | number
          }
        }
      }
      QBRelationship: {
        payload: Prisma.$QBRelationshipPayload<ExtArgs>
        fields: Prisma.QBRelationshipFieldRefs
        operations: {
          findUnique: {
            args: Prisma.QBRelationshipFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.QBRelationshipFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>
          }
          findFirst: {
            args: Prisma.QBRelationshipFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.QBRelationshipFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>
          }
          findMany: {
            args: Prisma.QBRelationshipFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>[]
          }
          create: {
            args: Prisma.QBRelationshipCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>
          }
          createMany: {
            args: Prisma.QBRelationshipCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.QBRelationshipCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>[]
          }
          delete: {
            args: Prisma.QBRelationshipDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>
          }
          update: {
            args: Prisma.QBRelationshipUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>
          }
          deleteMany: {
            args: Prisma.QBRelationshipDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.QBRelationshipUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.QBRelationshipUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$QBRelationshipPayload>
          }
          aggregate: {
            args: Prisma.QBRelationshipAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateQBRelationship>
          }
          groupBy: {
            args: Prisma.QBRelationshipGroupByArgs<ExtArgs>
            result: $Utils.Optional<QBRelationshipGroupByOutputType>[]
          }
          count: {
            args: Prisma.QBRelationshipCountArgs<ExtArgs>
            result: $Utils.Optional<QBRelationshipCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Defaults to stdout
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events
     * log: [
     *   { emit: 'stdout', level: 'query' },
     *   { emit: 'stdout', level: 'info' },
     *   { emit: 'stdout', level: 'warn' }
     *   { emit: 'stdout', level: 'error' }
     * ]
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
  }


  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type GetLogType<T extends LogLevel | LogDefinition> = T extends LogDefinition ? T['emit'] extends 'event' ? T['level'] : never : never
  export type GetEvents<T extends any> = T extends Array<LogLevel | LogDefinition> ?
    GetLogType<T[0]> | GetLogType<T[1]> | GetLogType<T[2]> | GetLogType<T[3]>
    : never

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  /**
   * These options are being passed into the middleware as "params"
   */
  export type MiddlewareParams = {
    model?: ModelName
    action: PrismaAction
    args: any
    dataPath: string[]
    runInTransaction: boolean
  }

  /**
   * The `T` type makes sure, that the `return proceed` is not forgotten in the middleware implementation
   */
  export type Middleware<T = any> = (
    params: MiddlewareParams,
    next: (params: MiddlewareParams) => $Utils.JsPromise<T>,
  ) => $Utils.JsPromise<T>

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type RoleCountOutputType
   */

  export type RoleCountOutputType = {
    users: number
    permissions: number
  }

  export type RoleCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    users?: boolean | RoleCountOutputTypeCountUsersArgs
    permissions?: boolean | RoleCountOutputTypeCountPermissionsArgs
  }

  // Custom InputTypes
  /**
   * RoleCountOutputType without action
   */
  export type RoleCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RoleCountOutputType
     */
    select?: RoleCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * RoleCountOutputType without action
   */
  export type RoleCountOutputTypeCountUsersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
  }

  /**
   * RoleCountOutputType without action
   */
  export type RoleCountOutputTypeCountPermissionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PermissionWhereInput
  }


  /**
   * Count Type QBTableCountOutputType
   */

  export type QBTableCountOutputType = {
    columns: number
    relationships: number
    targetRelationships: number
  }

  export type QBTableCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    columns?: boolean | QBTableCountOutputTypeCountColumnsArgs
    relationships?: boolean | QBTableCountOutputTypeCountRelationshipsArgs
    targetRelationships?: boolean | QBTableCountOutputTypeCountTargetRelationshipsArgs
  }

  // Custom InputTypes
  /**
   * QBTableCountOutputType without action
   */
  export type QBTableCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTableCountOutputType
     */
    select?: QBTableCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * QBTableCountOutputType without action
   */
  export type QBTableCountOutputTypeCountColumnsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: QBColumnWhereInput
  }

  /**
   * QBTableCountOutputType without action
   */
  export type QBTableCountOutputTypeCountRelationshipsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: QBRelationshipWhereInput
  }

  /**
   * QBTableCountOutputType without action
   */
  export type QBTableCountOutputTypeCountTargetRelationshipsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: QBRelationshipWhereInput
  }


  /**
   * Models
   */

  /**
   * Model User
   */

  export type AggregateUser = {
    _count: UserCountAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  export type UserMinAggregateOutputType = {
    id: string | null
    email: string | null
    password: string | null
    firstName: string | null
    lastName: string | null
    roleId: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserMaxAggregateOutputType = {
    id: string | null
    email: string | null
    password: string | null
    firstName: string | null
    lastName: string | null
    roleId: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserCountAggregateOutputType = {
    id: number
    email: number
    password: number
    firstName: number
    lastName: number
    roleId: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type UserMinAggregateInputType = {
    id?: true
    email?: true
    password?: true
    firstName?: true
    lastName?: true
    roleId?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserMaxAggregateInputType = {
    id?: true
    email?: true
    password?: true
    firstName?: true
    lastName?: true
    roleId?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserCountAggregateInputType = {
    id?: true
    email?: true
    password?: true
    firstName?: true
    lastName?: true
    roleId?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type UserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which User to aggregate.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Users
    **/
    _count?: true | UserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserMaxAggregateInputType
  }

  export type GetUserAggregateType<T extends UserAggregateArgs> = {
        [P in keyof T & keyof AggregateUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser[P]>
      : GetScalarType<T[P], AggregateUser[P]>
  }




  export type UserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
    orderBy?: UserOrderByWithAggregationInput | UserOrderByWithAggregationInput[]
    by: UserScalarFieldEnum[] | UserScalarFieldEnum
    having?: UserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserCountAggregateInputType | true
    _min?: UserMinAggregateInputType
    _max?: UserMaxAggregateInputType
  }

  export type UserGroupByOutputType = {
    id: string
    email: string
    password: string
    firstName: string
    lastName: string
    roleId: string
    createdAt: Date
    updatedAt: Date
    _count: UserCountAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserGroupByOutputType[P]>
            : GetScalarType<T[P], UserGroupByOutputType[P]>
        }
      >
    >


  export type UserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    password?: boolean
    firstName?: boolean
    lastName?: boolean
    roleId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    password?: boolean
    firstName?: boolean
    lastName?: boolean
    roleId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectScalar = {
    id?: boolean
    email?: boolean
    password?: boolean
    firstName?: boolean
    lastName?: boolean
    roleId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type UserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }
  export type UserIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }

  export type $UserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "User"
    objects: {
      role: Prisma.$RolePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      email: string
      password: string
      firstName: string
      lastName: string
      roleId: string
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["user"]>
    composites: {}
  }

  type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = $Result.GetResult<Prisma.$UserPayload, S>

  type UserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<UserFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: UserCountAggregateInputType | true
    }

  export interface UserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['User'], meta: { name: 'User' } }
    /**
     * Find zero or one User that matches the filter.
     * @param {UserFindUniqueArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserFindUniqueArgs>(args: SelectSubset<T, UserFindUniqueArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one User that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {UserFindUniqueOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(args: SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first User that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserFindFirstArgs>(args?: SelectSubset<T, UserFindFirstArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first User that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(args?: SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.user.findMany()
     * 
     * // Get first 10 Users
     * const users = await prisma.user.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userWithIdOnly = await prisma.user.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserFindManyArgs>(args?: SelectSubset<T, UserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a User.
     * @param {UserCreateArgs} args - Arguments to create a User.
     * @example
     * // Create one User
     * const User = await prisma.user.create({
     *   data: {
     *     // ... data to create a User
     *   }
     * })
     * 
     */
    create<T extends UserCreateArgs>(args: SelectSubset<T, UserCreateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many Users.
     * @param {UserCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserCreateManyArgs>(args?: SelectSubset<T, UserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Users and returns the data saved in the database.
     * @param {UserCreateManyAndReturnArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Users and only return the `id`
     * const userWithIdOnly = await prisma.user.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UserCreateManyAndReturnArgs>(args?: SelectSubset<T, UserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a User.
     * @param {UserDeleteArgs} args - Arguments to delete one User.
     * @example
     * // Delete one User
     * const User = await prisma.user.delete({
     *   where: {
     *     // ... filter to delete one User
     *   }
     * })
     * 
     */
    delete<T extends UserDeleteArgs>(args: SelectSubset<T, UserDeleteArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one User.
     * @param {UserUpdateArgs} args - Arguments to update one User.
     * @example
     * // Update one User
     * const user = await prisma.user.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserUpdateArgs>(args: SelectSubset<T, UserUpdateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more Users.
     * @param {UserDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.user.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserDeleteManyArgs>(args?: SelectSubset<T, UserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserUpdateManyArgs>(args: SelectSubset<T, UserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one User.
     * @param {UserUpsertArgs} args - Arguments to update or create a User.
     * @example
     * // Update or create a User
     * const user = await prisma.user.upsert({
     *   create: {
     *     // ... data to create a User
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User we want to update
     *   }
     * })
     */
    upsert<T extends UserUpsertArgs>(args: SelectSubset<T, UserUpsertArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.user.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
    **/
    count<T extends UserCountArgs>(
      args?: Subset<T, UserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UserAggregateArgs>(args: Subset<T, UserAggregateArgs>): Prisma.PrismaPromise<GetUserAggregateType<T>>

    /**
     * Group by User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends UserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserGroupByArgs['orderBy'] }
        : { orderBy?: UserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the User model
   */
  readonly fields: UserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for User.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    role<T extends RoleDefaultArgs<ExtArgs> = {}>(args?: Subset<T, RoleDefaultArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the User model
   */ 
  interface UserFieldRefs {
    readonly id: FieldRef<"User", 'String'>
    readonly email: FieldRef<"User", 'String'>
    readonly password: FieldRef<"User", 'String'>
    readonly firstName: FieldRef<"User", 'String'>
    readonly lastName: FieldRef<"User", 'String'>
    readonly roleId: FieldRef<"User", 'String'>
    readonly createdAt: FieldRef<"User", 'DateTime'>
    readonly updatedAt: FieldRef<"User", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * User findUnique
   */
  export type UserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findUniqueOrThrow
   */
  export type UserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findFirst
   */
  export type UserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findFirstOrThrow
   */
  export type UserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findMany
   */
  export type UserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which Users to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User create
   */
  export type UserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to create a User.
     */
    data: XOR<UserCreateInput, UserUncheckedCreateInput>
  }

  /**
   * User createMany
   */
  export type UserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User createManyAndReturn
   */
  export type UserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * User update
   */
  export type UserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to update a User.
     */
    data: XOR<UserUpdateInput, UserUncheckedUpdateInput>
    /**
     * Choose, which User to update.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User updateMany
   */
  export type UserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
  }

  /**
   * User upsert
   */
  export type UserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The filter to search for the User to update in case it exists.
     */
    where: UserWhereUniqueInput
    /**
     * In case the User found by the `where` argument doesn't exist, create a new User with this data.
     */
    create: XOR<UserCreateInput, UserUncheckedCreateInput>
    /**
     * In case the User was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserUpdateInput, UserUncheckedUpdateInput>
  }

  /**
   * User delete
   */
  export type UserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter which User to delete.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User deleteMany
   */
  export type UserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Users to delete
     */
    where?: UserWhereInput
  }

  /**
   * User without action
   */
  export type UserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
  }


  /**
   * Model Role
   */

  export type AggregateRole = {
    _count: RoleCountAggregateOutputType | null
    _min: RoleMinAggregateOutputType | null
    _max: RoleMaxAggregateOutputType | null
  }

  export type RoleMinAggregateOutputType = {
    id: string | null
    name: string | null
    description: string | null
    createdAt: Date | null
  }

  export type RoleMaxAggregateOutputType = {
    id: string | null
    name: string | null
    description: string | null
    createdAt: Date | null
  }

  export type RoleCountAggregateOutputType = {
    id: number
    name: number
    description: number
    createdAt: number
    _all: number
  }


  export type RoleMinAggregateInputType = {
    id?: true
    name?: true
    description?: true
    createdAt?: true
  }

  export type RoleMaxAggregateInputType = {
    id?: true
    name?: true
    description?: true
    createdAt?: true
  }

  export type RoleCountAggregateInputType = {
    id?: true
    name?: true
    description?: true
    createdAt?: true
    _all?: true
  }

  export type RoleAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Role to aggregate.
     */
    where?: RoleWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Roles to fetch.
     */
    orderBy?: RoleOrderByWithRelationInput | RoleOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: RoleWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Roles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Roles.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Roles
    **/
    _count?: true | RoleCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: RoleMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: RoleMaxAggregateInputType
  }

  export type GetRoleAggregateType<T extends RoleAggregateArgs> = {
        [P in keyof T & keyof AggregateRole]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRole[P]>
      : GetScalarType<T[P], AggregateRole[P]>
  }




  export type RoleGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RoleWhereInput
    orderBy?: RoleOrderByWithAggregationInput | RoleOrderByWithAggregationInput[]
    by: RoleScalarFieldEnum[] | RoleScalarFieldEnum
    having?: RoleScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: RoleCountAggregateInputType | true
    _min?: RoleMinAggregateInputType
    _max?: RoleMaxAggregateInputType
  }

  export type RoleGroupByOutputType = {
    id: string
    name: string
    description: string | null
    createdAt: Date
    _count: RoleCountAggregateOutputType | null
    _min: RoleMinAggregateOutputType | null
    _max: RoleMaxAggregateOutputType | null
  }

  type GetRoleGroupByPayload<T extends RoleGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<RoleGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof RoleGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RoleGroupByOutputType[P]>
            : GetScalarType<T[P], RoleGroupByOutputType[P]>
        }
      >
    >


  export type RoleSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    description?: boolean
    createdAt?: boolean
    users?: boolean | Role$usersArgs<ExtArgs>
    permissions?: boolean | Role$permissionsArgs<ExtArgs>
    _count?: boolean | RoleCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["role"]>

  export type RoleSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    description?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["role"]>

  export type RoleSelectScalar = {
    id?: boolean
    name?: boolean
    description?: boolean
    createdAt?: boolean
  }

  export type RoleInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    users?: boolean | Role$usersArgs<ExtArgs>
    permissions?: boolean | Role$permissionsArgs<ExtArgs>
    _count?: boolean | RoleCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type RoleIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $RolePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Role"
    objects: {
      users: Prisma.$UserPayload<ExtArgs>[]
      permissions: Prisma.$PermissionPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      description: string | null
      createdAt: Date
    }, ExtArgs["result"]["role"]>
    composites: {}
  }

  type RoleGetPayload<S extends boolean | null | undefined | RoleDefaultArgs> = $Result.GetResult<Prisma.$RolePayload, S>

  type RoleCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<RoleFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: RoleCountAggregateInputType | true
    }

  export interface RoleDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Role'], meta: { name: 'Role' } }
    /**
     * Find zero or one Role that matches the filter.
     * @param {RoleFindUniqueArgs} args - Arguments to find a Role
     * @example
     * // Get one Role
     * const role = await prisma.role.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RoleFindUniqueArgs>(args: SelectSubset<T, RoleFindUniqueArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one Role that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {RoleFindUniqueOrThrowArgs} args - Arguments to find a Role
     * @example
     * // Get one Role
     * const role = await prisma.role.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RoleFindUniqueOrThrowArgs>(args: SelectSubset<T, RoleFindUniqueOrThrowArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first Role that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RoleFindFirstArgs} args - Arguments to find a Role
     * @example
     * // Get one Role
     * const role = await prisma.role.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RoleFindFirstArgs>(args?: SelectSubset<T, RoleFindFirstArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first Role that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RoleFindFirstOrThrowArgs} args - Arguments to find a Role
     * @example
     * // Get one Role
     * const role = await prisma.role.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RoleFindFirstOrThrowArgs>(args?: SelectSubset<T, RoleFindFirstOrThrowArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more Roles that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RoleFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Roles
     * const roles = await prisma.role.findMany()
     * 
     * // Get first 10 Roles
     * const roles = await prisma.role.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const roleWithIdOnly = await prisma.role.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends RoleFindManyArgs>(args?: SelectSubset<T, RoleFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "findMany">>

    /**
     * Create a Role.
     * @param {RoleCreateArgs} args - Arguments to create a Role.
     * @example
     * // Create one Role
     * const Role = await prisma.role.create({
     *   data: {
     *     // ... data to create a Role
     *   }
     * })
     * 
     */
    create<T extends RoleCreateArgs>(args: SelectSubset<T, RoleCreateArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many Roles.
     * @param {RoleCreateManyArgs} args - Arguments to create many Roles.
     * @example
     * // Create many Roles
     * const role = await prisma.role.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends RoleCreateManyArgs>(args?: SelectSubset<T, RoleCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Roles and returns the data saved in the database.
     * @param {RoleCreateManyAndReturnArgs} args - Arguments to create many Roles.
     * @example
     * // Create many Roles
     * const role = await prisma.role.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Roles and only return the `id`
     * const roleWithIdOnly = await prisma.role.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends RoleCreateManyAndReturnArgs>(args?: SelectSubset<T, RoleCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a Role.
     * @param {RoleDeleteArgs} args - Arguments to delete one Role.
     * @example
     * // Delete one Role
     * const Role = await prisma.role.delete({
     *   where: {
     *     // ... filter to delete one Role
     *   }
     * })
     * 
     */
    delete<T extends RoleDeleteArgs>(args: SelectSubset<T, RoleDeleteArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one Role.
     * @param {RoleUpdateArgs} args - Arguments to update one Role.
     * @example
     * // Update one Role
     * const role = await prisma.role.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends RoleUpdateArgs>(args: SelectSubset<T, RoleUpdateArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more Roles.
     * @param {RoleDeleteManyArgs} args - Arguments to filter Roles to delete.
     * @example
     * // Delete a few Roles
     * const { count } = await prisma.role.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends RoleDeleteManyArgs>(args?: SelectSubset<T, RoleDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Roles.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RoleUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Roles
     * const role = await prisma.role.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends RoleUpdateManyArgs>(args: SelectSubset<T, RoleUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Role.
     * @param {RoleUpsertArgs} args - Arguments to update or create a Role.
     * @example
     * // Update or create a Role
     * const role = await prisma.role.upsert({
     *   create: {
     *     // ... data to create a Role
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Role we want to update
     *   }
     * })
     */
    upsert<T extends RoleUpsertArgs>(args: SelectSubset<T, RoleUpsertArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of Roles.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RoleCountArgs} args - Arguments to filter Roles to count.
     * @example
     * // Count the number of Roles
     * const count = await prisma.role.count({
     *   where: {
     *     // ... the filter for the Roles we want to count
     *   }
     * })
    **/
    count<T extends RoleCountArgs>(
      args?: Subset<T, RoleCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], RoleCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Role.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RoleAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends RoleAggregateArgs>(args: Subset<T, RoleAggregateArgs>): Prisma.PrismaPromise<GetRoleAggregateType<T>>

    /**
     * Group by Role.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RoleGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends RoleGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: RoleGroupByArgs['orderBy'] }
        : { orderBy?: RoleGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, RoleGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetRoleGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Role model
   */
  readonly fields: RoleFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Role.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RoleClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    users<T extends Role$usersArgs<ExtArgs> = {}>(args?: Subset<T, Role$usersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany"> | Null>
    permissions<T extends Role$permissionsArgs<ExtArgs> = {}>(args?: Subset<T, Role$permissionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Role model
   */ 
  interface RoleFieldRefs {
    readonly id: FieldRef<"Role", 'String'>
    readonly name: FieldRef<"Role", 'String'>
    readonly description: FieldRef<"Role", 'String'>
    readonly createdAt: FieldRef<"Role", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Role findUnique
   */
  export type RoleFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * Filter, which Role to fetch.
     */
    where: RoleWhereUniqueInput
  }

  /**
   * Role findUniqueOrThrow
   */
  export type RoleFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * Filter, which Role to fetch.
     */
    where: RoleWhereUniqueInput
  }

  /**
   * Role findFirst
   */
  export type RoleFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * Filter, which Role to fetch.
     */
    where?: RoleWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Roles to fetch.
     */
    orderBy?: RoleOrderByWithRelationInput | RoleOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Roles.
     */
    cursor?: RoleWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Roles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Roles.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Roles.
     */
    distinct?: RoleScalarFieldEnum | RoleScalarFieldEnum[]
  }

  /**
   * Role findFirstOrThrow
   */
  export type RoleFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * Filter, which Role to fetch.
     */
    where?: RoleWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Roles to fetch.
     */
    orderBy?: RoleOrderByWithRelationInput | RoleOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Roles.
     */
    cursor?: RoleWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Roles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Roles.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Roles.
     */
    distinct?: RoleScalarFieldEnum | RoleScalarFieldEnum[]
  }

  /**
   * Role findMany
   */
  export type RoleFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * Filter, which Roles to fetch.
     */
    where?: RoleWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Roles to fetch.
     */
    orderBy?: RoleOrderByWithRelationInput | RoleOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Roles.
     */
    cursor?: RoleWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Roles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Roles.
     */
    skip?: number
    distinct?: RoleScalarFieldEnum | RoleScalarFieldEnum[]
  }

  /**
   * Role create
   */
  export type RoleCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * The data needed to create a Role.
     */
    data: XOR<RoleCreateInput, RoleUncheckedCreateInput>
  }

  /**
   * Role createMany
   */
  export type RoleCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Roles.
     */
    data: RoleCreateManyInput | RoleCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Role createManyAndReturn
   */
  export type RoleCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many Roles.
     */
    data: RoleCreateManyInput | RoleCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Role update
   */
  export type RoleUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * The data needed to update a Role.
     */
    data: XOR<RoleUpdateInput, RoleUncheckedUpdateInput>
    /**
     * Choose, which Role to update.
     */
    where: RoleWhereUniqueInput
  }

  /**
   * Role updateMany
   */
  export type RoleUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Roles.
     */
    data: XOR<RoleUpdateManyMutationInput, RoleUncheckedUpdateManyInput>
    /**
     * Filter which Roles to update
     */
    where?: RoleWhereInput
  }

  /**
   * Role upsert
   */
  export type RoleUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * The filter to search for the Role to update in case it exists.
     */
    where: RoleWhereUniqueInput
    /**
     * In case the Role found by the `where` argument doesn't exist, create a new Role with this data.
     */
    create: XOR<RoleCreateInput, RoleUncheckedCreateInput>
    /**
     * In case the Role was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RoleUpdateInput, RoleUncheckedUpdateInput>
  }

  /**
   * Role delete
   */
  export type RoleDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
    /**
     * Filter which Role to delete.
     */
    where: RoleWhereUniqueInput
  }

  /**
   * Role deleteMany
   */
  export type RoleDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Roles to delete
     */
    where?: RoleWhereInput
  }

  /**
   * Role.users
   */
  export type Role$usersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    cursor?: UserWhereUniqueInput
    take?: number
    skip?: number
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * Role.permissions
   */
  export type Role$permissionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    where?: PermissionWhereInput
    orderBy?: PermissionOrderByWithRelationInput | PermissionOrderByWithRelationInput[]
    cursor?: PermissionWhereUniqueInput
    take?: number
    skip?: number
    distinct?: PermissionScalarFieldEnum | PermissionScalarFieldEnum[]
  }

  /**
   * Role without action
   */
  export type RoleDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Role
     */
    select?: RoleSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RoleInclude<ExtArgs> | null
  }


  /**
   * Model Permission
   */

  export type AggregatePermission = {
    _count: PermissionCountAggregateOutputType | null
    _min: PermissionMinAggregateOutputType | null
    _max: PermissionMaxAggregateOutputType | null
  }

  export type PermissionMinAggregateOutputType = {
    id: string | null
    roleId: string | null
    tableName: string | null
    columnName: string | null
    action: $Enums.PermissionAction | null
    createdAt: Date | null
  }

  export type PermissionMaxAggregateOutputType = {
    id: string | null
    roleId: string | null
    tableName: string | null
    columnName: string | null
    action: $Enums.PermissionAction | null
    createdAt: Date | null
  }

  export type PermissionCountAggregateOutputType = {
    id: number
    roleId: number
    tableName: number
    columnName: number
    action: number
    createdAt: number
    _all: number
  }


  export type PermissionMinAggregateInputType = {
    id?: true
    roleId?: true
    tableName?: true
    columnName?: true
    action?: true
    createdAt?: true
  }

  export type PermissionMaxAggregateInputType = {
    id?: true
    roleId?: true
    tableName?: true
    columnName?: true
    action?: true
    createdAt?: true
  }

  export type PermissionCountAggregateInputType = {
    id?: true
    roleId?: true
    tableName?: true
    columnName?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type PermissionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Permission to aggregate.
     */
    where?: PermissionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Permissions to fetch.
     */
    orderBy?: PermissionOrderByWithRelationInput | PermissionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PermissionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Permissions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Permissions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Permissions
    **/
    _count?: true | PermissionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PermissionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PermissionMaxAggregateInputType
  }

  export type GetPermissionAggregateType<T extends PermissionAggregateArgs> = {
        [P in keyof T & keyof AggregatePermission]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePermission[P]>
      : GetScalarType<T[P], AggregatePermission[P]>
  }




  export type PermissionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PermissionWhereInput
    orderBy?: PermissionOrderByWithAggregationInput | PermissionOrderByWithAggregationInput[]
    by: PermissionScalarFieldEnum[] | PermissionScalarFieldEnum
    having?: PermissionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PermissionCountAggregateInputType | true
    _min?: PermissionMinAggregateInputType
    _max?: PermissionMaxAggregateInputType
  }

  export type PermissionGroupByOutputType = {
    id: string
    roleId: string
    tableName: string
    columnName: string | null
    action: $Enums.PermissionAction
    createdAt: Date
    _count: PermissionCountAggregateOutputType | null
    _min: PermissionMinAggregateOutputType | null
    _max: PermissionMaxAggregateOutputType | null
  }

  type GetPermissionGroupByPayload<T extends PermissionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PermissionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PermissionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PermissionGroupByOutputType[P]>
            : GetScalarType<T[P], PermissionGroupByOutputType[P]>
        }
      >
    >


  export type PermissionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    roleId?: boolean
    tableName?: boolean
    columnName?: boolean
    action?: boolean
    createdAt?: boolean
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["permission"]>

  export type PermissionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    roleId?: boolean
    tableName?: boolean
    columnName?: boolean
    action?: boolean
    createdAt?: boolean
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["permission"]>

  export type PermissionSelectScalar = {
    id?: boolean
    roleId?: boolean
    tableName?: boolean
    columnName?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type PermissionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }
  export type PermissionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    role?: boolean | RoleDefaultArgs<ExtArgs>
  }

  export type $PermissionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Permission"
    objects: {
      role: Prisma.$RolePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      roleId: string
      tableName: string
      columnName: string | null
      action: $Enums.PermissionAction
      createdAt: Date
    }, ExtArgs["result"]["permission"]>
    composites: {}
  }

  type PermissionGetPayload<S extends boolean | null | undefined | PermissionDefaultArgs> = $Result.GetResult<Prisma.$PermissionPayload, S>

  type PermissionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<PermissionFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: PermissionCountAggregateInputType | true
    }

  export interface PermissionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Permission'], meta: { name: 'Permission' } }
    /**
     * Find zero or one Permission that matches the filter.
     * @param {PermissionFindUniqueArgs} args - Arguments to find a Permission
     * @example
     * // Get one Permission
     * const permission = await prisma.permission.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PermissionFindUniqueArgs>(args: SelectSubset<T, PermissionFindUniqueArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one Permission that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {PermissionFindUniqueOrThrowArgs} args - Arguments to find a Permission
     * @example
     * // Get one Permission
     * const permission = await prisma.permission.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PermissionFindUniqueOrThrowArgs>(args: SelectSubset<T, PermissionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first Permission that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PermissionFindFirstArgs} args - Arguments to find a Permission
     * @example
     * // Get one Permission
     * const permission = await prisma.permission.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PermissionFindFirstArgs>(args?: SelectSubset<T, PermissionFindFirstArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first Permission that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PermissionFindFirstOrThrowArgs} args - Arguments to find a Permission
     * @example
     * // Get one Permission
     * const permission = await prisma.permission.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PermissionFindFirstOrThrowArgs>(args?: SelectSubset<T, PermissionFindFirstOrThrowArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more Permissions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PermissionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Permissions
     * const permissions = await prisma.permission.findMany()
     * 
     * // Get first 10 Permissions
     * const permissions = await prisma.permission.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const permissionWithIdOnly = await prisma.permission.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends PermissionFindManyArgs>(args?: SelectSubset<T, PermissionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a Permission.
     * @param {PermissionCreateArgs} args - Arguments to create a Permission.
     * @example
     * // Create one Permission
     * const Permission = await prisma.permission.create({
     *   data: {
     *     // ... data to create a Permission
     *   }
     * })
     * 
     */
    create<T extends PermissionCreateArgs>(args: SelectSubset<T, PermissionCreateArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many Permissions.
     * @param {PermissionCreateManyArgs} args - Arguments to create many Permissions.
     * @example
     * // Create many Permissions
     * const permission = await prisma.permission.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PermissionCreateManyArgs>(args?: SelectSubset<T, PermissionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Permissions and returns the data saved in the database.
     * @param {PermissionCreateManyAndReturnArgs} args - Arguments to create many Permissions.
     * @example
     * // Create many Permissions
     * const permission = await prisma.permission.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Permissions and only return the `id`
     * const permissionWithIdOnly = await prisma.permission.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PermissionCreateManyAndReturnArgs>(args?: SelectSubset<T, PermissionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a Permission.
     * @param {PermissionDeleteArgs} args - Arguments to delete one Permission.
     * @example
     * // Delete one Permission
     * const Permission = await prisma.permission.delete({
     *   where: {
     *     // ... filter to delete one Permission
     *   }
     * })
     * 
     */
    delete<T extends PermissionDeleteArgs>(args: SelectSubset<T, PermissionDeleteArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one Permission.
     * @param {PermissionUpdateArgs} args - Arguments to update one Permission.
     * @example
     * // Update one Permission
     * const permission = await prisma.permission.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PermissionUpdateArgs>(args: SelectSubset<T, PermissionUpdateArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more Permissions.
     * @param {PermissionDeleteManyArgs} args - Arguments to filter Permissions to delete.
     * @example
     * // Delete a few Permissions
     * const { count } = await prisma.permission.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PermissionDeleteManyArgs>(args?: SelectSubset<T, PermissionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Permissions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PermissionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Permissions
     * const permission = await prisma.permission.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PermissionUpdateManyArgs>(args: SelectSubset<T, PermissionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Permission.
     * @param {PermissionUpsertArgs} args - Arguments to update or create a Permission.
     * @example
     * // Update or create a Permission
     * const permission = await prisma.permission.upsert({
     *   create: {
     *     // ... data to create a Permission
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Permission we want to update
     *   }
     * })
     */
    upsert<T extends PermissionUpsertArgs>(args: SelectSubset<T, PermissionUpsertArgs<ExtArgs>>): Prisma__PermissionClient<$Result.GetResult<Prisma.$PermissionPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of Permissions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PermissionCountArgs} args - Arguments to filter Permissions to count.
     * @example
     * // Count the number of Permissions
     * const count = await prisma.permission.count({
     *   where: {
     *     // ... the filter for the Permissions we want to count
     *   }
     * })
    **/
    count<T extends PermissionCountArgs>(
      args?: Subset<T, PermissionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PermissionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Permission.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PermissionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends PermissionAggregateArgs>(args: Subset<T, PermissionAggregateArgs>): Prisma.PrismaPromise<GetPermissionAggregateType<T>>

    /**
     * Group by Permission.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PermissionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends PermissionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PermissionGroupByArgs['orderBy'] }
        : { orderBy?: PermissionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, PermissionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPermissionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Permission model
   */
  readonly fields: PermissionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Permission.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PermissionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    role<T extends RoleDefaultArgs<ExtArgs> = {}>(args?: Subset<T, RoleDefaultArgs<ExtArgs>>): Prisma__RoleClient<$Result.GetResult<Prisma.$RolePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Permission model
   */ 
  interface PermissionFieldRefs {
    readonly id: FieldRef<"Permission", 'String'>
    readonly roleId: FieldRef<"Permission", 'String'>
    readonly tableName: FieldRef<"Permission", 'String'>
    readonly columnName: FieldRef<"Permission", 'String'>
    readonly action: FieldRef<"Permission", 'PermissionAction'>
    readonly createdAt: FieldRef<"Permission", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Permission findUnique
   */
  export type PermissionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * Filter, which Permission to fetch.
     */
    where: PermissionWhereUniqueInput
  }

  /**
   * Permission findUniqueOrThrow
   */
  export type PermissionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * Filter, which Permission to fetch.
     */
    where: PermissionWhereUniqueInput
  }

  /**
   * Permission findFirst
   */
  export type PermissionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * Filter, which Permission to fetch.
     */
    where?: PermissionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Permissions to fetch.
     */
    orderBy?: PermissionOrderByWithRelationInput | PermissionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Permissions.
     */
    cursor?: PermissionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Permissions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Permissions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Permissions.
     */
    distinct?: PermissionScalarFieldEnum | PermissionScalarFieldEnum[]
  }

  /**
   * Permission findFirstOrThrow
   */
  export type PermissionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * Filter, which Permission to fetch.
     */
    where?: PermissionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Permissions to fetch.
     */
    orderBy?: PermissionOrderByWithRelationInput | PermissionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Permissions.
     */
    cursor?: PermissionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Permissions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Permissions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Permissions.
     */
    distinct?: PermissionScalarFieldEnum | PermissionScalarFieldEnum[]
  }

  /**
   * Permission findMany
   */
  export type PermissionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * Filter, which Permissions to fetch.
     */
    where?: PermissionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Permissions to fetch.
     */
    orderBy?: PermissionOrderByWithRelationInput | PermissionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Permissions.
     */
    cursor?: PermissionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Permissions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Permissions.
     */
    skip?: number
    distinct?: PermissionScalarFieldEnum | PermissionScalarFieldEnum[]
  }

  /**
   * Permission create
   */
  export type PermissionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * The data needed to create a Permission.
     */
    data: XOR<PermissionCreateInput, PermissionUncheckedCreateInput>
  }

  /**
   * Permission createMany
   */
  export type PermissionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Permissions.
     */
    data: PermissionCreateManyInput | PermissionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Permission createManyAndReturn
   */
  export type PermissionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many Permissions.
     */
    data: PermissionCreateManyInput | PermissionCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Permission update
   */
  export type PermissionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * The data needed to update a Permission.
     */
    data: XOR<PermissionUpdateInput, PermissionUncheckedUpdateInput>
    /**
     * Choose, which Permission to update.
     */
    where: PermissionWhereUniqueInput
  }

  /**
   * Permission updateMany
   */
  export type PermissionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Permissions.
     */
    data: XOR<PermissionUpdateManyMutationInput, PermissionUncheckedUpdateManyInput>
    /**
     * Filter which Permissions to update
     */
    where?: PermissionWhereInput
  }

  /**
   * Permission upsert
   */
  export type PermissionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * The filter to search for the Permission to update in case it exists.
     */
    where: PermissionWhereUniqueInput
    /**
     * In case the Permission found by the `where` argument doesn't exist, create a new Permission with this data.
     */
    create: XOR<PermissionCreateInput, PermissionUncheckedCreateInput>
    /**
     * In case the Permission was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PermissionUpdateInput, PermissionUncheckedUpdateInput>
  }

  /**
   * Permission delete
   */
  export type PermissionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
    /**
     * Filter which Permission to delete.
     */
    where: PermissionWhereUniqueInput
  }

  /**
   * Permission deleteMany
   */
  export type PermissionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Permissions to delete
     */
    where?: PermissionWhereInput
  }

  /**
   * Permission without action
   */
  export type PermissionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Permission
     */
    select?: PermissionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PermissionInclude<ExtArgs> | null
  }


  /**
   * Model SavedQuery
   */

  export type AggregateSavedQuery = {
    _count: SavedQueryCountAggregateOutputType | null
    _min: SavedQueryMinAggregateOutputType | null
    _max: SavedQueryMaxAggregateOutputType | null
  }

  export type SavedQueryMinAggregateOutputType = {
    id: string | null
    name: string | null
    description: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type SavedQueryMaxAggregateOutputType = {
    id: string | null
    name: string | null
    description: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type SavedQueryCountAggregateOutputType = {
    id: number
    name: number
    description: number
    queryJson: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type SavedQueryMinAggregateInputType = {
    id?: true
    name?: true
    description?: true
    createdAt?: true
    updatedAt?: true
  }

  export type SavedQueryMaxAggregateInputType = {
    id?: true
    name?: true
    description?: true
    createdAt?: true
    updatedAt?: true
  }

  export type SavedQueryCountAggregateInputType = {
    id?: true
    name?: true
    description?: true
    queryJson?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type SavedQueryAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SavedQuery to aggregate.
     */
    where?: SavedQueryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SavedQueries to fetch.
     */
    orderBy?: SavedQueryOrderByWithRelationInput | SavedQueryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SavedQueryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SavedQueries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SavedQueries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned SavedQueries
    **/
    _count?: true | SavedQueryCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SavedQueryMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SavedQueryMaxAggregateInputType
  }

  export type GetSavedQueryAggregateType<T extends SavedQueryAggregateArgs> = {
        [P in keyof T & keyof AggregateSavedQuery]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSavedQuery[P]>
      : GetScalarType<T[P], AggregateSavedQuery[P]>
  }




  export type SavedQueryGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SavedQueryWhereInput
    orderBy?: SavedQueryOrderByWithAggregationInput | SavedQueryOrderByWithAggregationInput[]
    by: SavedQueryScalarFieldEnum[] | SavedQueryScalarFieldEnum
    having?: SavedQueryScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SavedQueryCountAggregateInputType | true
    _min?: SavedQueryMinAggregateInputType
    _max?: SavedQueryMaxAggregateInputType
  }

  export type SavedQueryGroupByOutputType = {
    id: string
    name: string
    description: string | null
    queryJson: JsonValue
    createdAt: Date
    updatedAt: Date
    _count: SavedQueryCountAggregateOutputType | null
    _min: SavedQueryMinAggregateOutputType | null
    _max: SavedQueryMaxAggregateOutputType | null
  }

  type GetSavedQueryGroupByPayload<T extends SavedQueryGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SavedQueryGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SavedQueryGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SavedQueryGroupByOutputType[P]>
            : GetScalarType<T[P], SavedQueryGroupByOutputType[P]>
        }
      >
    >


  export type SavedQuerySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    description?: boolean
    queryJson?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["savedQuery"]>

  export type SavedQuerySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    description?: boolean
    queryJson?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["savedQuery"]>

  export type SavedQuerySelectScalar = {
    id?: boolean
    name?: boolean
    description?: boolean
    queryJson?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }


  export type $SavedQueryPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "SavedQuery"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      description: string | null
      queryJson: Prisma.JsonValue
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["savedQuery"]>
    composites: {}
  }

  type SavedQueryGetPayload<S extends boolean | null | undefined | SavedQueryDefaultArgs> = $Result.GetResult<Prisma.$SavedQueryPayload, S>

  type SavedQueryCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<SavedQueryFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: SavedQueryCountAggregateInputType | true
    }

  export interface SavedQueryDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['SavedQuery'], meta: { name: 'SavedQuery' } }
    /**
     * Find zero or one SavedQuery that matches the filter.
     * @param {SavedQueryFindUniqueArgs} args - Arguments to find a SavedQuery
     * @example
     * // Get one SavedQuery
     * const savedQuery = await prisma.savedQuery.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SavedQueryFindUniqueArgs>(args: SelectSubset<T, SavedQueryFindUniqueArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one SavedQuery that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {SavedQueryFindUniqueOrThrowArgs} args - Arguments to find a SavedQuery
     * @example
     * // Get one SavedQuery
     * const savedQuery = await prisma.savedQuery.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SavedQueryFindUniqueOrThrowArgs>(args: SelectSubset<T, SavedQueryFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first SavedQuery that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SavedQueryFindFirstArgs} args - Arguments to find a SavedQuery
     * @example
     * // Get one SavedQuery
     * const savedQuery = await prisma.savedQuery.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SavedQueryFindFirstArgs>(args?: SelectSubset<T, SavedQueryFindFirstArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first SavedQuery that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SavedQueryFindFirstOrThrowArgs} args - Arguments to find a SavedQuery
     * @example
     * // Get one SavedQuery
     * const savedQuery = await prisma.savedQuery.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SavedQueryFindFirstOrThrowArgs>(args?: SelectSubset<T, SavedQueryFindFirstOrThrowArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more SavedQueries that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SavedQueryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all SavedQueries
     * const savedQueries = await prisma.savedQuery.findMany()
     * 
     * // Get first 10 SavedQueries
     * const savedQueries = await prisma.savedQuery.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const savedQueryWithIdOnly = await prisma.savedQuery.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SavedQueryFindManyArgs>(args?: SelectSubset<T, SavedQueryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a SavedQuery.
     * @param {SavedQueryCreateArgs} args - Arguments to create a SavedQuery.
     * @example
     * // Create one SavedQuery
     * const SavedQuery = await prisma.savedQuery.create({
     *   data: {
     *     // ... data to create a SavedQuery
     *   }
     * })
     * 
     */
    create<T extends SavedQueryCreateArgs>(args: SelectSubset<T, SavedQueryCreateArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many SavedQueries.
     * @param {SavedQueryCreateManyArgs} args - Arguments to create many SavedQueries.
     * @example
     * // Create many SavedQueries
     * const savedQuery = await prisma.savedQuery.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SavedQueryCreateManyArgs>(args?: SelectSubset<T, SavedQueryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many SavedQueries and returns the data saved in the database.
     * @param {SavedQueryCreateManyAndReturnArgs} args - Arguments to create many SavedQueries.
     * @example
     * // Create many SavedQueries
     * const savedQuery = await prisma.savedQuery.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many SavedQueries and only return the `id`
     * const savedQueryWithIdOnly = await prisma.savedQuery.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SavedQueryCreateManyAndReturnArgs>(args?: SelectSubset<T, SavedQueryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a SavedQuery.
     * @param {SavedQueryDeleteArgs} args - Arguments to delete one SavedQuery.
     * @example
     * // Delete one SavedQuery
     * const SavedQuery = await prisma.savedQuery.delete({
     *   where: {
     *     // ... filter to delete one SavedQuery
     *   }
     * })
     * 
     */
    delete<T extends SavedQueryDeleteArgs>(args: SelectSubset<T, SavedQueryDeleteArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one SavedQuery.
     * @param {SavedQueryUpdateArgs} args - Arguments to update one SavedQuery.
     * @example
     * // Update one SavedQuery
     * const savedQuery = await prisma.savedQuery.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SavedQueryUpdateArgs>(args: SelectSubset<T, SavedQueryUpdateArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more SavedQueries.
     * @param {SavedQueryDeleteManyArgs} args - Arguments to filter SavedQueries to delete.
     * @example
     * // Delete a few SavedQueries
     * const { count } = await prisma.savedQuery.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SavedQueryDeleteManyArgs>(args?: SelectSubset<T, SavedQueryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SavedQueries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SavedQueryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many SavedQueries
     * const savedQuery = await prisma.savedQuery.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SavedQueryUpdateManyArgs>(args: SelectSubset<T, SavedQueryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one SavedQuery.
     * @param {SavedQueryUpsertArgs} args - Arguments to update or create a SavedQuery.
     * @example
     * // Update or create a SavedQuery
     * const savedQuery = await prisma.savedQuery.upsert({
     *   create: {
     *     // ... data to create a SavedQuery
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the SavedQuery we want to update
     *   }
     * })
     */
    upsert<T extends SavedQueryUpsertArgs>(args: SelectSubset<T, SavedQueryUpsertArgs<ExtArgs>>): Prisma__SavedQueryClient<$Result.GetResult<Prisma.$SavedQueryPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of SavedQueries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SavedQueryCountArgs} args - Arguments to filter SavedQueries to count.
     * @example
     * // Count the number of SavedQueries
     * const count = await prisma.savedQuery.count({
     *   where: {
     *     // ... the filter for the SavedQueries we want to count
     *   }
     * })
    **/
    count<T extends SavedQueryCountArgs>(
      args?: Subset<T, SavedQueryCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SavedQueryCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a SavedQuery.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SavedQueryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends SavedQueryAggregateArgs>(args: Subset<T, SavedQueryAggregateArgs>): Prisma.PrismaPromise<GetSavedQueryAggregateType<T>>

    /**
     * Group by SavedQuery.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SavedQueryGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends SavedQueryGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SavedQueryGroupByArgs['orderBy'] }
        : { orderBy?: SavedQueryGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, SavedQueryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSavedQueryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the SavedQuery model
   */
  readonly fields: SavedQueryFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for SavedQuery.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SavedQueryClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the SavedQuery model
   */ 
  interface SavedQueryFieldRefs {
    readonly id: FieldRef<"SavedQuery", 'String'>
    readonly name: FieldRef<"SavedQuery", 'String'>
    readonly description: FieldRef<"SavedQuery", 'String'>
    readonly queryJson: FieldRef<"SavedQuery", 'Json'>
    readonly createdAt: FieldRef<"SavedQuery", 'DateTime'>
    readonly updatedAt: FieldRef<"SavedQuery", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * SavedQuery findUnique
   */
  export type SavedQueryFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * Filter, which SavedQuery to fetch.
     */
    where: SavedQueryWhereUniqueInput
  }

  /**
   * SavedQuery findUniqueOrThrow
   */
  export type SavedQueryFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * Filter, which SavedQuery to fetch.
     */
    where: SavedQueryWhereUniqueInput
  }

  /**
   * SavedQuery findFirst
   */
  export type SavedQueryFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * Filter, which SavedQuery to fetch.
     */
    where?: SavedQueryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SavedQueries to fetch.
     */
    orderBy?: SavedQueryOrderByWithRelationInput | SavedQueryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SavedQueries.
     */
    cursor?: SavedQueryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SavedQueries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SavedQueries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SavedQueries.
     */
    distinct?: SavedQueryScalarFieldEnum | SavedQueryScalarFieldEnum[]
  }

  /**
   * SavedQuery findFirstOrThrow
   */
  export type SavedQueryFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * Filter, which SavedQuery to fetch.
     */
    where?: SavedQueryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SavedQueries to fetch.
     */
    orderBy?: SavedQueryOrderByWithRelationInput | SavedQueryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SavedQueries.
     */
    cursor?: SavedQueryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SavedQueries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SavedQueries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SavedQueries.
     */
    distinct?: SavedQueryScalarFieldEnum | SavedQueryScalarFieldEnum[]
  }

  /**
   * SavedQuery findMany
   */
  export type SavedQueryFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * Filter, which SavedQueries to fetch.
     */
    where?: SavedQueryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SavedQueries to fetch.
     */
    orderBy?: SavedQueryOrderByWithRelationInput | SavedQueryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing SavedQueries.
     */
    cursor?: SavedQueryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SavedQueries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SavedQueries.
     */
    skip?: number
    distinct?: SavedQueryScalarFieldEnum | SavedQueryScalarFieldEnum[]
  }

  /**
   * SavedQuery create
   */
  export type SavedQueryCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * The data needed to create a SavedQuery.
     */
    data: XOR<SavedQueryCreateInput, SavedQueryUncheckedCreateInput>
  }

  /**
   * SavedQuery createMany
   */
  export type SavedQueryCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many SavedQueries.
     */
    data: SavedQueryCreateManyInput | SavedQueryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SavedQuery createManyAndReturn
   */
  export type SavedQueryCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many SavedQueries.
     */
    data: SavedQueryCreateManyInput | SavedQueryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SavedQuery update
   */
  export type SavedQueryUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * The data needed to update a SavedQuery.
     */
    data: XOR<SavedQueryUpdateInput, SavedQueryUncheckedUpdateInput>
    /**
     * Choose, which SavedQuery to update.
     */
    where: SavedQueryWhereUniqueInput
  }

  /**
   * SavedQuery updateMany
   */
  export type SavedQueryUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update SavedQueries.
     */
    data: XOR<SavedQueryUpdateManyMutationInput, SavedQueryUncheckedUpdateManyInput>
    /**
     * Filter which SavedQueries to update
     */
    where?: SavedQueryWhereInput
  }

  /**
   * SavedQuery upsert
   */
  export type SavedQueryUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * The filter to search for the SavedQuery to update in case it exists.
     */
    where: SavedQueryWhereUniqueInput
    /**
     * In case the SavedQuery found by the `where` argument doesn't exist, create a new SavedQuery with this data.
     */
    create: XOR<SavedQueryCreateInput, SavedQueryUncheckedCreateInput>
    /**
     * In case the SavedQuery was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SavedQueryUpdateInput, SavedQueryUncheckedUpdateInput>
  }

  /**
   * SavedQuery delete
   */
  export type SavedQueryDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
    /**
     * Filter which SavedQuery to delete.
     */
    where: SavedQueryWhereUniqueInput
  }

  /**
   * SavedQuery deleteMany
   */
  export type SavedQueryDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SavedQueries to delete
     */
    where?: SavedQueryWhereInput
  }

  /**
   * SavedQuery without action
   */
  export type SavedQueryDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SavedQuery
     */
    select?: SavedQuerySelect<ExtArgs> | null
  }


  /**
   * Model QueryLog
   */

  export type AggregateQueryLog = {
    _count: QueryLogCountAggregateOutputType | null
    _avg: QueryLogAvgAggregateOutputType | null
    _sum: QueryLogSumAggregateOutputType | null
    _min: QueryLogMinAggregateOutputType | null
    _max: QueryLogMaxAggregateOutputType | null
  }

  export type QueryLogAvgAggregateOutputType = {
    executionTime: number | null
    rowCount: number | null
  }

  export type QueryLogSumAggregateOutputType = {
    executionTime: number | null
    rowCount: number | null
  }

  export type QueryLogMinAggregateOutputType = {
    id: string | null
    executionTime: number | null
    rowCount: number | null
    success: boolean | null
    errorMessage: string | null
    createdAt: Date | null
  }

  export type QueryLogMaxAggregateOutputType = {
    id: string | null
    executionTime: number | null
    rowCount: number | null
    success: boolean | null
    errorMessage: string | null
    createdAt: Date | null
  }

  export type QueryLogCountAggregateOutputType = {
    id: number
    queryJson: number
    executionTime: number
    rowCount: number
    success: number
    errorMessage: number
    createdAt: number
    _all: number
  }


  export type QueryLogAvgAggregateInputType = {
    executionTime?: true
    rowCount?: true
  }

  export type QueryLogSumAggregateInputType = {
    executionTime?: true
    rowCount?: true
  }

  export type QueryLogMinAggregateInputType = {
    id?: true
    executionTime?: true
    rowCount?: true
    success?: true
    errorMessage?: true
    createdAt?: true
  }

  export type QueryLogMaxAggregateInputType = {
    id?: true
    executionTime?: true
    rowCount?: true
    success?: true
    errorMessage?: true
    createdAt?: true
  }

  export type QueryLogCountAggregateInputType = {
    id?: true
    queryJson?: true
    executionTime?: true
    rowCount?: true
    success?: true
    errorMessage?: true
    createdAt?: true
    _all?: true
  }

  export type QueryLogAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QueryLog to aggregate.
     */
    where?: QueryLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QueryLogs to fetch.
     */
    orderBy?: QueryLogOrderByWithRelationInput | QueryLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: QueryLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QueryLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QueryLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned QueryLogs
    **/
    _count?: true | QueryLogCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: QueryLogAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: QueryLogSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: QueryLogMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: QueryLogMaxAggregateInputType
  }

  export type GetQueryLogAggregateType<T extends QueryLogAggregateArgs> = {
        [P in keyof T & keyof AggregateQueryLog]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateQueryLog[P]>
      : GetScalarType<T[P], AggregateQueryLog[P]>
  }




  export type QueryLogGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: QueryLogWhereInput
    orderBy?: QueryLogOrderByWithAggregationInput | QueryLogOrderByWithAggregationInput[]
    by: QueryLogScalarFieldEnum[] | QueryLogScalarFieldEnum
    having?: QueryLogScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: QueryLogCountAggregateInputType | true
    _avg?: QueryLogAvgAggregateInputType
    _sum?: QueryLogSumAggregateInputType
    _min?: QueryLogMinAggregateInputType
    _max?: QueryLogMaxAggregateInputType
  }

  export type QueryLogGroupByOutputType = {
    id: string
    queryJson: JsonValue
    executionTime: number
    rowCount: number
    success: boolean
    errorMessage: string | null
    createdAt: Date
    _count: QueryLogCountAggregateOutputType | null
    _avg: QueryLogAvgAggregateOutputType | null
    _sum: QueryLogSumAggregateOutputType | null
    _min: QueryLogMinAggregateOutputType | null
    _max: QueryLogMaxAggregateOutputType | null
  }

  type GetQueryLogGroupByPayload<T extends QueryLogGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<QueryLogGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof QueryLogGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], QueryLogGroupByOutputType[P]>
            : GetScalarType<T[P], QueryLogGroupByOutputType[P]>
        }
      >
    >


  export type QueryLogSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    queryJson?: boolean
    executionTime?: boolean
    rowCount?: boolean
    success?: boolean
    errorMessage?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["queryLog"]>

  export type QueryLogSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    queryJson?: boolean
    executionTime?: boolean
    rowCount?: boolean
    success?: boolean
    errorMessage?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["queryLog"]>

  export type QueryLogSelectScalar = {
    id?: boolean
    queryJson?: boolean
    executionTime?: boolean
    rowCount?: boolean
    success?: boolean
    errorMessage?: boolean
    createdAt?: boolean
  }


  export type $QueryLogPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "QueryLog"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      queryJson: Prisma.JsonValue
      executionTime: number
      rowCount: number
      success: boolean
      errorMessage: string | null
      createdAt: Date
    }, ExtArgs["result"]["queryLog"]>
    composites: {}
  }

  type QueryLogGetPayload<S extends boolean | null | undefined | QueryLogDefaultArgs> = $Result.GetResult<Prisma.$QueryLogPayload, S>

  type QueryLogCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<QueryLogFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: QueryLogCountAggregateInputType | true
    }

  export interface QueryLogDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['QueryLog'], meta: { name: 'QueryLog' } }
    /**
     * Find zero or one QueryLog that matches the filter.
     * @param {QueryLogFindUniqueArgs} args - Arguments to find a QueryLog
     * @example
     * // Get one QueryLog
     * const queryLog = await prisma.queryLog.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends QueryLogFindUniqueArgs>(args: SelectSubset<T, QueryLogFindUniqueArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one QueryLog that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {QueryLogFindUniqueOrThrowArgs} args - Arguments to find a QueryLog
     * @example
     * // Get one QueryLog
     * const queryLog = await prisma.queryLog.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends QueryLogFindUniqueOrThrowArgs>(args: SelectSubset<T, QueryLogFindUniqueOrThrowArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first QueryLog that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QueryLogFindFirstArgs} args - Arguments to find a QueryLog
     * @example
     * // Get one QueryLog
     * const queryLog = await prisma.queryLog.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends QueryLogFindFirstArgs>(args?: SelectSubset<T, QueryLogFindFirstArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first QueryLog that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QueryLogFindFirstOrThrowArgs} args - Arguments to find a QueryLog
     * @example
     * // Get one QueryLog
     * const queryLog = await prisma.queryLog.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends QueryLogFindFirstOrThrowArgs>(args?: SelectSubset<T, QueryLogFindFirstOrThrowArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more QueryLogs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QueryLogFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all QueryLogs
     * const queryLogs = await prisma.queryLog.findMany()
     * 
     * // Get first 10 QueryLogs
     * const queryLogs = await prisma.queryLog.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const queryLogWithIdOnly = await prisma.queryLog.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends QueryLogFindManyArgs>(args?: SelectSubset<T, QueryLogFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a QueryLog.
     * @param {QueryLogCreateArgs} args - Arguments to create a QueryLog.
     * @example
     * // Create one QueryLog
     * const QueryLog = await prisma.queryLog.create({
     *   data: {
     *     // ... data to create a QueryLog
     *   }
     * })
     * 
     */
    create<T extends QueryLogCreateArgs>(args: SelectSubset<T, QueryLogCreateArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many QueryLogs.
     * @param {QueryLogCreateManyArgs} args - Arguments to create many QueryLogs.
     * @example
     * // Create many QueryLogs
     * const queryLog = await prisma.queryLog.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends QueryLogCreateManyArgs>(args?: SelectSubset<T, QueryLogCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many QueryLogs and returns the data saved in the database.
     * @param {QueryLogCreateManyAndReturnArgs} args - Arguments to create many QueryLogs.
     * @example
     * // Create many QueryLogs
     * const queryLog = await prisma.queryLog.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many QueryLogs and only return the `id`
     * const queryLogWithIdOnly = await prisma.queryLog.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends QueryLogCreateManyAndReturnArgs>(args?: SelectSubset<T, QueryLogCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a QueryLog.
     * @param {QueryLogDeleteArgs} args - Arguments to delete one QueryLog.
     * @example
     * // Delete one QueryLog
     * const QueryLog = await prisma.queryLog.delete({
     *   where: {
     *     // ... filter to delete one QueryLog
     *   }
     * })
     * 
     */
    delete<T extends QueryLogDeleteArgs>(args: SelectSubset<T, QueryLogDeleteArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one QueryLog.
     * @param {QueryLogUpdateArgs} args - Arguments to update one QueryLog.
     * @example
     * // Update one QueryLog
     * const queryLog = await prisma.queryLog.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends QueryLogUpdateArgs>(args: SelectSubset<T, QueryLogUpdateArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more QueryLogs.
     * @param {QueryLogDeleteManyArgs} args - Arguments to filter QueryLogs to delete.
     * @example
     * // Delete a few QueryLogs
     * const { count } = await prisma.queryLog.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends QueryLogDeleteManyArgs>(args?: SelectSubset<T, QueryLogDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more QueryLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QueryLogUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many QueryLogs
     * const queryLog = await prisma.queryLog.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends QueryLogUpdateManyArgs>(args: SelectSubset<T, QueryLogUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one QueryLog.
     * @param {QueryLogUpsertArgs} args - Arguments to update or create a QueryLog.
     * @example
     * // Update or create a QueryLog
     * const queryLog = await prisma.queryLog.upsert({
     *   create: {
     *     // ... data to create a QueryLog
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the QueryLog we want to update
     *   }
     * })
     */
    upsert<T extends QueryLogUpsertArgs>(args: SelectSubset<T, QueryLogUpsertArgs<ExtArgs>>): Prisma__QueryLogClient<$Result.GetResult<Prisma.$QueryLogPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of QueryLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QueryLogCountArgs} args - Arguments to filter QueryLogs to count.
     * @example
     * // Count the number of QueryLogs
     * const count = await prisma.queryLog.count({
     *   where: {
     *     // ... the filter for the QueryLogs we want to count
     *   }
     * })
    **/
    count<T extends QueryLogCountArgs>(
      args?: Subset<T, QueryLogCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], QueryLogCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a QueryLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QueryLogAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends QueryLogAggregateArgs>(args: Subset<T, QueryLogAggregateArgs>): Prisma.PrismaPromise<GetQueryLogAggregateType<T>>

    /**
     * Group by QueryLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QueryLogGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends QueryLogGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: QueryLogGroupByArgs['orderBy'] }
        : { orderBy?: QueryLogGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, QueryLogGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetQueryLogGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the QueryLog model
   */
  readonly fields: QueryLogFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for QueryLog.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__QueryLogClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the QueryLog model
   */ 
  interface QueryLogFieldRefs {
    readonly id: FieldRef<"QueryLog", 'String'>
    readonly queryJson: FieldRef<"QueryLog", 'Json'>
    readonly executionTime: FieldRef<"QueryLog", 'Int'>
    readonly rowCount: FieldRef<"QueryLog", 'Int'>
    readonly success: FieldRef<"QueryLog", 'Boolean'>
    readonly errorMessage: FieldRef<"QueryLog", 'String'>
    readonly createdAt: FieldRef<"QueryLog", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * QueryLog findUnique
   */
  export type QueryLogFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * Filter, which QueryLog to fetch.
     */
    where: QueryLogWhereUniqueInput
  }

  /**
   * QueryLog findUniqueOrThrow
   */
  export type QueryLogFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * Filter, which QueryLog to fetch.
     */
    where: QueryLogWhereUniqueInput
  }

  /**
   * QueryLog findFirst
   */
  export type QueryLogFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * Filter, which QueryLog to fetch.
     */
    where?: QueryLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QueryLogs to fetch.
     */
    orderBy?: QueryLogOrderByWithRelationInput | QueryLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QueryLogs.
     */
    cursor?: QueryLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QueryLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QueryLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QueryLogs.
     */
    distinct?: QueryLogScalarFieldEnum | QueryLogScalarFieldEnum[]
  }

  /**
   * QueryLog findFirstOrThrow
   */
  export type QueryLogFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * Filter, which QueryLog to fetch.
     */
    where?: QueryLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QueryLogs to fetch.
     */
    orderBy?: QueryLogOrderByWithRelationInput | QueryLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QueryLogs.
     */
    cursor?: QueryLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QueryLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QueryLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QueryLogs.
     */
    distinct?: QueryLogScalarFieldEnum | QueryLogScalarFieldEnum[]
  }

  /**
   * QueryLog findMany
   */
  export type QueryLogFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * Filter, which QueryLogs to fetch.
     */
    where?: QueryLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QueryLogs to fetch.
     */
    orderBy?: QueryLogOrderByWithRelationInput | QueryLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing QueryLogs.
     */
    cursor?: QueryLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QueryLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QueryLogs.
     */
    skip?: number
    distinct?: QueryLogScalarFieldEnum | QueryLogScalarFieldEnum[]
  }

  /**
   * QueryLog create
   */
  export type QueryLogCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * The data needed to create a QueryLog.
     */
    data: XOR<QueryLogCreateInput, QueryLogUncheckedCreateInput>
  }

  /**
   * QueryLog createMany
   */
  export type QueryLogCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many QueryLogs.
     */
    data: QueryLogCreateManyInput | QueryLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * QueryLog createManyAndReturn
   */
  export type QueryLogCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many QueryLogs.
     */
    data: QueryLogCreateManyInput | QueryLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * QueryLog update
   */
  export type QueryLogUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * The data needed to update a QueryLog.
     */
    data: XOR<QueryLogUpdateInput, QueryLogUncheckedUpdateInput>
    /**
     * Choose, which QueryLog to update.
     */
    where: QueryLogWhereUniqueInput
  }

  /**
   * QueryLog updateMany
   */
  export type QueryLogUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update QueryLogs.
     */
    data: XOR<QueryLogUpdateManyMutationInput, QueryLogUncheckedUpdateManyInput>
    /**
     * Filter which QueryLogs to update
     */
    where?: QueryLogWhereInput
  }

  /**
   * QueryLog upsert
   */
  export type QueryLogUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * The filter to search for the QueryLog to update in case it exists.
     */
    where: QueryLogWhereUniqueInput
    /**
     * In case the QueryLog found by the `where` argument doesn't exist, create a new QueryLog with this data.
     */
    create: XOR<QueryLogCreateInput, QueryLogUncheckedCreateInput>
    /**
     * In case the QueryLog was found with the provided `where` argument, update it with this data.
     */
    update: XOR<QueryLogUpdateInput, QueryLogUncheckedUpdateInput>
  }

  /**
   * QueryLog delete
   */
  export type QueryLogDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
    /**
     * Filter which QueryLog to delete.
     */
    where: QueryLogWhereUniqueInput
  }

  /**
   * QueryLog deleteMany
   */
  export type QueryLogDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QueryLogs to delete
     */
    where?: QueryLogWhereInput
  }

  /**
   * QueryLog without action
   */
  export type QueryLogDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QueryLog
     */
    select?: QueryLogSelect<ExtArgs> | null
  }


  /**
   * Model Export
   */

  export type AggregateExport = {
    _count: ExportCountAggregateOutputType | null
    _avg: ExportAvgAggregateOutputType | null
    _sum: ExportSumAggregateOutputType | null
    _min: ExportMinAggregateOutputType | null
    _max: ExportMaxAggregateOutputType | null
  }

  export type ExportAvgAggregateOutputType = {
    rowCount: number | null
    fileSize: number | null
  }

  export type ExportSumAggregateOutputType = {
    rowCount: number | null
    fileSize: number | null
  }

  export type ExportMinAggregateOutputType = {
    id: string | null
    format: $Enums.ExportFormat | null
    rowCount: number | null
    fileSize: number | null
    downloadUrl: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type ExportMaxAggregateOutputType = {
    id: string | null
    format: $Enums.ExportFormat | null
    rowCount: number | null
    fileSize: number | null
    downloadUrl: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type ExportCountAggregateOutputType = {
    id: number
    format: number
    rowCount: number
    fileSize: number
    downloadUrl: number
    expiresAt: number
    createdAt: number
    _all: number
  }


  export type ExportAvgAggregateInputType = {
    rowCount?: true
    fileSize?: true
  }

  export type ExportSumAggregateInputType = {
    rowCount?: true
    fileSize?: true
  }

  export type ExportMinAggregateInputType = {
    id?: true
    format?: true
    rowCount?: true
    fileSize?: true
    downloadUrl?: true
    expiresAt?: true
    createdAt?: true
  }

  export type ExportMaxAggregateInputType = {
    id?: true
    format?: true
    rowCount?: true
    fileSize?: true
    downloadUrl?: true
    expiresAt?: true
    createdAt?: true
  }

  export type ExportCountAggregateInputType = {
    id?: true
    format?: true
    rowCount?: true
    fileSize?: true
    downloadUrl?: true
    expiresAt?: true
    createdAt?: true
    _all?: true
  }

  export type ExportAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Export to aggregate.
     */
    where?: ExportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Exports to fetch.
     */
    orderBy?: ExportOrderByWithRelationInput | ExportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ExportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Exports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Exports.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Exports
    **/
    _count?: true | ExportCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ExportAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ExportSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ExportMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ExportMaxAggregateInputType
  }

  export type GetExportAggregateType<T extends ExportAggregateArgs> = {
        [P in keyof T & keyof AggregateExport]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateExport[P]>
      : GetScalarType<T[P], AggregateExport[P]>
  }




  export type ExportGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExportWhereInput
    orderBy?: ExportOrderByWithAggregationInput | ExportOrderByWithAggregationInput[]
    by: ExportScalarFieldEnum[] | ExportScalarFieldEnum
    having?: ExportScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ExportCountAggregateInputType | true
    _avg?: ExportAvgAggregateInputType
    _sum?: ExportSumAggregateInputType
    _min?: ExportMinAggregateInputType
    _max?: ExportMaxAggregateInputType
  }

  export type ExportGroupByOutputType = {
    id: string
    format: $Enums.ExportFormat
    rowCount: number
    fileSize: number
    downloadUrl: string | null
    expiresAt: Date
    createdAt: Date
    _count: ExportCountAggregateOutputType | null
    _avg: ExportAvgAggregateOutputType | null
    _sum: ExportSumAggregateOutputType | null
    _min: ExportMinAggregateOutputType | null
    _max: ExportMaxAggregateOutputType | null
  }

  type GetExportGroupByPayload<T extends ExportGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ExportGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ExportGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ExportGroupByOutputType[P]>
            : GetScalarType<T[P], ExportGroupByOutputType[P]>
        }
      >
    >


  export type ExportSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    format?: boolean
    rowCount?: boolean
    fileSize?: boolean
    downloadUrl?: boolean
    expiresAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["export"]>

  export type ExportSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    format?: boolean
    rowCount?: boolean
    fileSize?: boolean
    downloadUrl?: boolean
    expiresAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["export"]>

  export type ExportSelectScalar = {
    id?: boolean
    format?: boolean
    rowCount?: boolean
    fileSize?: boolean
    downloadUrl?: boolean
    expiresAt?: boolean
    createdAt?: boolean
  }


  export type $ExportPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Export"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      format: $Enums.ExportFormat
      rowCount: number
      fileSize: number
      downloadUrl: string | null
      expiresAt: Date
      createdAt: Date
    }, ExtArgs["result"]["export"]>
    composites: {}
  }

  type ExportGetPayload<S extends boolean | null | undefined | ExportDefaultArgs> = $Result.GetResult<Prisma.$ExportPayload, S>

  type ExportCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<ExportFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: ExportCountAggregateInputType | true
    }

  export interface ExportDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Export'], meta: { name: 'Export' } }
    /**
     * Find zero or one Export that matches the filter.
     * @param {ExportFindUniqueArgs} args - Arguments to find a Export
     * @example
     * // Get one Export
     * const export = await prisma.export.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ExportFindUniqueArgs>(args: SelectSubset<T, ExportFindUniqueArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one Export that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {ExportFindUniqueOrThrowArgs} args - Arguments to find a Export
     * @example
     * // Get one Export
     * const export = await prisma.export.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ExportFindUniqueOrThrowArgs>(args: SelectSubset<T, ExportFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first Export that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExportFindFirstArgs} args - Arguments to find a Export
     * @example
     * // Get one Export
     * const export = await prisma.export.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ExportFindFirstArgs>(args?: SelectSubset<T, ExportFindFirstArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first Export that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExportFindFirstOrThrowArgs} args - Arguments to find a Export
     * @example
     * // Get one Export
     * const export = await prisma.export.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ExportFindFirstOrThrowArgs>(args?: SelectSubset<T, ExportFindFirstOrThrowArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more Exports that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExportFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Exports
     * const exports = await prisma.export.findMany()
     * 
     * // Get first 10 Exports
     * const exports = await prisma.export.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const exportWithIdOnly = await prisma.export.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ExportFindManyArgs>(args?: SelectSubset<T, ExportFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a Export.
     * @param {ExportCreateArgs} args - Arguments to create a Export.
     * @example
     * // Create one Export
     * const Export = await prisma.export.create({
     *   data: {
     *     // ... data to create a Export
     *   }
     * })
     * 
     */
    create<T extends ExportCreateArgs>(args: SelectSubset<T, ExportCreateArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many Exports.
     * @param {ExportCreateManyArgs} args - Arguments to create many Exports.
     * @example
     * // Create many Exports
     * const export = await prisma.export.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ExportCreateManyArgs>(args?: SelectSubset<T, ExportCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Exports and returns the data saved in the database.
     * @param {ExportCreateManyAndReturnArgs} args - Arguments to create many Exports.
     * @example
     * // Create many Exports
     * const export = await prisma.export.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Exports and only return the `id`
     * const exportWithIdOnly = await prisma.export.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ExportCreateManyAndReturnArgs>(args?: SelectSubset<T, ExportCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a Export.
     * @param {ExportDeleteArgs} args - Arguments to delete one Export.
     * @example
     * // Delete one Export
     * const Export = await prisma.export.delete({
     *   where: {
     *     // ... filter to delete one Export
     *   }
     * })
     * 
     */
    delete<T extends ExportDeleteArgs>(args: SelectSubset<T, ExportDeleteArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one Export.
     * @param {ExportUpdateArgs} args - Arguments to update one Export.
     * @example
     * // Update one Export
     * const export = await prisma.export.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ExportUpdateArgs>(args: SelectSubset<T, ExportUpdateArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more Exports.
     * @param {ExportDeleteManyArgs} args - Arguments to filter Exports to delete.
     * @example
     * // Delete a few Exports
     * const { count } = await prisma.export.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ExportDeleteManyArgs>(args?: SelectSubset<T, ExportDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Exports.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExportUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Exports
     * const export = await prisma.export.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ExportUpdateManyArgs>(args: SelectSubset<T, ExportUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Export.
     * @param {ExportUpsertArgs} args - Arguments to update or create a Export.
     * @example
     * // Update or create a Export
     * const export = await prisma.export.upsert({
     *   create: {
     *     // ... data to create a Export
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Export we want to update
     *   }
     * })
     */
    upsert<T extends ExportUpsertArgs>(args: SelectSubset<T, ExportUpsertArgs<ExtArgs>>): Prisma__ExportClient<$Result.GetResult<Prisma.$ExportPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of Exports.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExportCountArgs} args - Arguments to filter Exports to count.
     * @example
     * // Count the number of Exports
     * const count = await prisma.export.count({
     *   where: {
     *     // ... the filter for the Exports we want to count
     *   }
     * })
    **/
    count<T extends ExportCountArgs>(
      args?: Subset<T, ExportCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ExportCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Export.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExportAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ExportAggregateArgs>(args: Subset<T, ExportAggregateArgs>): Prisma.PrismaPromise<GetExportAggregateType<T>>

    /**
     * Group by Export.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExportGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ExportGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ExportGroupByArgs['orderBy'] }
        : { orderBy?: ExportGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ExportGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetExportGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Export model
   */
  readonly fields: ExportFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Export.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ExportClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Export model
   */ 
  interface ExportFieldRefs {
    readonly id: FieldRef<"Export", 'String'>
    readonly format: FieldRef<"Export", 'ExportFormat'>
    readonly rowCount: FieldRef<"Export", 'Int'>
    readonly fileSize: FieldRef<"Export", 'Int'>
    readonly downloadUrl: FieldRef<"Export", 'String'>
    readonly expiresAt: FieldRef<"Export", 'DateTime'>
    readonly createdAt: FieldRef<"Export", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Export findUnique
   */
  export type ExportFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * Filter, which Export to fetch.
     */
    where: ExportWhereUniqueInput
  }

  /**
   * Export findUniqueOrThrow
   */
  export type ExportFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * Filter, which Export to fetch.
     */
    where: ExportWhereUniqueInput
  }

  /**
   * Export findFirst
   */
  export type ExportFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * Filter, which Export to fetch.
     */
    where?: ExportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Exports to fetch.
     */
    orderBy?: ExportOrderByWithRelationInput | ExportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Exports.
     */
    cursor?: ExportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Exports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Exports.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Exports.
     */
    distinct?: ExportScalarFieldEnum | ExportScalarFieldEnum[]
  }

  /**
   * Export findFirstOrThrow
   */
  export type ExportFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * Filter, which Export to fetch.
     */
    where?: ExportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Exports to fetch.
     */
    orderBy?: ExportOrderByWithRelationInput | ExportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Exports.
     */
    cursor?: ExportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Exports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Exports.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Exports.
     */
    distinct?: ExportScalarFieldEnum | ExportScalarFieldEnum[]
  }

  /**
   * Export findMany
   */
  export type ExportFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * Filter, which Exports to fetch.
     */
    where?: ExportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Exports to fetch.
     */
    orderBy?: ExportOrderByWithRelationInput | ExportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Exports.
     */
    cursor?: ExportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Exports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Exports.
     */
    skip?: number
    distinct?: ExportScalarFieldEnum | ExportScalarFieldEnum[]
  }

  /**
   * Export create
   */
  export type ExportCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * The data needed to create a Export.
     */
    data: XOR<ExportCreateInput, ExportUncheckedCreateInput>
  }

  /**
   * Export createMany
   */
  export type ExportCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Exports.
     */
    data: ExportCreateManyInput | ExportCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Export createManyAndReturn
   */
  export type ExportCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many Exports.
     */
    data: ExportCreateManyInput | ExportCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Export update
   */
  export type ExportUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * The data needed to update a Export.
     */
    data: XOR<ExportUpdateInput, ExportUncheckedUpdateInput>
    /**
     * Choose, which Export to update.
     */
    where: ExportWhereUniqueInput
  }

  /**
   * Export updateMany
   */
  export type ExportUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Exports.
     */
    data: XOR<ExportUpdateManyMutationInput, ExportUncheckedUpdateManyInput>
    /**
     * Filter which Exports to update
     */
    where?: ExportWhereInput
  }

  /**
   * Export upsert
   */
  export type ExportUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * The filter to search for the Export to update in case it exists.
     */
    where: ExportWhereUniqueInput
    /**
     * In case the Export found by the `where` argument doesn't exist, create a new Export with this data.
     */
    create: XOR<ExportCreateInput, ExportUncheckedCreateInput>
    /**
     * In case the Export was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ExportUpdateInput, ExportUncheckedUpdateInput>
  }

  /**
   * Export delete
   */
  export type ExportDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
    /**
     * Filter which Export to delete.
     */
    where: ExportWhereUniqueInput
  }

  /**
   * Export deleteMany
   */
  export type ExportDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Exports to delete
     */
    where?: ExportWhereInput
  }

  /**
   * Export without action
   */
  export type ExportDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Export
     */
    select?: ExportSelect<ExtArgs> | null
  }


  /**
   * Model QBTable
   */

  export type AggregateQBTable = {
    _count: QBTableCountAggregateOutputType | null
    _min: QBTableMinAggregateOutputType | null
    _max: QBTableMaxAggregateOutputType | null
  }

  export type QBTableMinAggregateOutputType = {
    id: string | null
    name: string | null
    displayName: string | null
    description: string | null
    isActive: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type QBTableMaxAggregateOutputType = {
    id: string | null
    name: string | null
    displayName: string | null
    description: string | null
    isActive: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type QBTableCountAggregateOutputType = {
    id: number
    name: number
    displayName: number
    description: number
    isActive: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type QBTableMinAggregateInputType = {
    id?: true
    name?: true
    displayName?: true
    description?: true
    isActive?: true
    createdAt?: true
    updatedAt?: true
  }

  export type QBTableMaxAggregateInputType = {
    id?: true
    name?: true
    displayName?: true
    description?: true
    isActive?: true
    createdAt?: true
    updatedAt?: true
  }

  export type QBTableCountAggregateInputType = {
    id?: true
    name?: true
    displayName?: true
    description?: true
    isActive?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type QBTableAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QBTable to aggregate.
     */
    where?: QBTableWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBTables to fetch.
     */
    orderBy?: QBTableOrderByWithRelationInput | QBTableOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: QBTableWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBTables from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBTables.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned QBTables
    **/
    _count?: true | QBTableCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: QBTableMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: QBTableMaxAggregateInputType
  }

  export type GetQBTableAggregateType<T extends QBTableAggregateArgs> = {
        [P in keyof T & keyof AggregateQBTable]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateQBTable[P]>
      : GetScalarType<T[P], AggregateQBTable[P]>
  }




  export type QBTableGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: QBTableWhereInput
    orderBy?: QBTableOrderByWithAggregationInput | QBTableOrderByWithAggregationInput[]
    by: QBTableScalarFieldEnum[] | QBTableScalarFieldEnum
    having?: QBTableScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: QBTableCountAggregateInputType | true
    _min?: QBTableMinAggregateInputType
    _max?: QBTableMaxAggregateInputType
  }

  export type QBTableGroupByOutputType = {
    id: string
    name: string
    displayName: string
    description: string | null
    isActive: boolean
    createdAt: Date
    updatedAt: Date
    _count: QBTableCountAggregateOutputType | null
    _min: QBTableMinAggregateOutputType | null
    _max: QBTableMaxAggregateOutputType | null
  }

  type GetQBTableGroupByPayload<T extends QBTableGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<QBTableGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof QBTableGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], QBTableGroupByOutputType[P]>
            : GetScalarType<T[P], QBTableGroupByOutputType[P]>
        }
      >
    >


  export type QBTableSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    displayName?: boolean
    description?: boolean
    isActive?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    columns?: boolean | QBTable$columnsArgs<ExtArgs>
    relationships?: boolean | QBTable$relationshipsArgs<ExtArgs>
    targetRelationships?: boolean | QBTable$targetRelationshipsArgs<ExtArgs>
    _count?: boolean | QBTableCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["qBTable"]>

  export type QBTableSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    displayName?: boolean
    description?: boolean
    isActive?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["qBTable"]>

  export type QBTableSelectScalar = {
    id?: boolean
    name?: boolean
    displayName?: boolean
    description?: boolean
    isActive?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type QBTableInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    columns?: boolean | QBTable$columnsArgs<ExtArgs>
    relationships?: boolean | QBTable$relationshipsArgs<ExtArgs>
    targetRelationships?: boolean | QBTable$targetRelationshipsArgs<ExtArgs>
    _count?: boolean | QBTableCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type QBTableIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $QBTablePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "QBTable"
    objects: {
      columns: Prisma.$QBColumnPayload<ExtArgs>[]
      relationships: Prisma.$QBRelationshipPayload<ExtArgs>[]
      targetRelationships: Prisma.$QBRelationshipPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      displayName: string
      description: string | null
      isActive: boolean
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["qBTable"]>
    composites: {}
  }

  type QBTableGetPayload<S extends boolean | null | undefined | QBTableDefaultArgs> = $Result.GetResult<Prisma.$QBTablePayload, S>

  type QBTableCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<QBTableFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: QBTableCountAggregateInputType | true
    }

  export interface QBTableDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['QBTable'], meta: { name: 'QBTable' } }
    /**
     * Find zero or one QBTable that matches the filter.
     * @param {QBTableFindUniqueArgs} args - Arguments to find a QBTable
     * @example
     * // Get one QBTable
     * const qBTable = await prisma.qBTable.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends QBTableFindUniqueArgs>(args: SelectSubset<T, QBTableFindUniqueArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one QBTable that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {QBTableFindUniqueOrThrowArgs} args - Arguments to find a QBTable
     * @example
     * // Get one QBTable
     * const qBTable = await prisma.qBTable.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends QBTableFindUniqueOrThrowArgs>(args: SelectSubset<T, QBTableFindUniqueOrThrowArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first QBTable that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBTableFindFirstArgs} args - Arguments to find a QBTable
     * @example
     * // Get one QBTable
     * const qBTable = await prisma.qBTable.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends QBTableFindFirstArgs>(args?: SelectSubset<T, QBTableFindFirstArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first QBTable that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBTableFindFirstOrThrowArgs} args - Arguments to find a QBTable
     * @example
     * // Get one QBTable
     * const qBTable = await prisma.qBTable.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends QBTableFindFirstOrThrowArgs>(args?: SelectSubset<T, QBTableFindFirstOrThrowArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more QBTables that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBTableFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all QBTables
     * const qBTables = await prisma.qBTable.findMany()
     * 
     * // Get first 10 QBTables
     * const qBTables = await prisma.qBTable.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const qBTableWithIdOnly = await prisma.qBTable.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends QBTableFindManyArgs>(args?: SelectSubset<T, QBTableFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findMany">>

    /**
     * Create a QBTable.
     * @param {QBTableCreateArgs} args - Arguments to create a QBTable.
     * @example
     * // Create one QBTable
     * const QBTable = await prisma.qBTable.create({
     *   data: {
     *     // ... data to create a QBTable
     *   }
     * })
     * 
     */
    create<T extends QBTableCreateArgs>(args: SelectSubset<T, QBTableCreateArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many QBTables.
     * @param {QBTableCreateManyArgs} args - Arguments to create many QBTables.
     * @example
     * // Create many QBTables
     * const qBTable = await prisma.qBTable.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends QBTableCreateManyArgs>(args?: SelectSubset<T, QBTableCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many QBTables and returns the data saved in the database.
     * @param {QBTableCreateManyAndReturnArgs} args - Arguments to create many QBTables.
     * @example
     * // Create many QBTables
     * const qBTable = await prisma.qBTable.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many QBTables and only return the `id`
     * const qBTableWithIdOnly = await prisma.qBTable.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends QBTableCreateManyAndReturnArgs>(args?: SelectSubset<T, QBTableCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a QBTable.
     * @param {QBTableDeleteArgs} args - Arguments to delete one QBTable.
     * @example
     * // Delete one QBTable
     * const QBTable = await prisma.qBTable.delete({
     *   where: {
     *     // ... filter to delete one QBTable
     *   }
     * })
     * 
     */
    delete<T extends QBTableDeleteArgs>(args: SelectSubset<T, QBTableDeleteArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one QBTable.
     * @param {QBTableUpdateArgs} args - Arguments to update one QBTable.
     * @example
     * // Update one QBTable
     * const qBTable = await prisma.qBTable.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends QBTableUpdateArgs>(args: SelectSubset<T, QBTableUpdateArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more QBTables.
     * @param {QBTableDeleteManyArgs} args - Arguments to filter QBTables to delete.
     * @example
     * // Delete a few QBTables
     * const { count } = await prisma.qBTable.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends QBTableDeleteManyArgs>(args?: SelectSubset<T, QBTableDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more QBTables.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBTableUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many QBTables
     * const qBTable = await prisma.qBTable.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends QBTableUpdateManyArgs>(args: SelectSubset<T, QBTableUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one QBTable.
     * @param {QBTableUpsertArgs} args - Arguments to update or create a QBTable.
     * @example
     * // Update or create a QBTable
     * const qBTable = await prisma.qBTable.upsert({
     *   create: {
     *     // ... data to create a QBTable
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the QBTable we want to update
     *   }
     * })
     */
    upsert<T extends QBTableUpsertArgs>(args: SelectSubset<T, QBTableUpsertArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of QBTables.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBTableCountArgs} args - Arguments to filter QBTables to count.
     * @example
     * // Count the number of QBTables
     * const count = await prisma.qBTable.count({
     *   where: {
     *     // ... the filter for the QBTables we want to count
     *   }
     * })
    **/
    count<T extends QBTableCountArgs>(
      args?: Subset<T, QBTableCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], QBTableCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a QBTable.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBTableAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends QBTableAggregateArgs>(args: Subset<T, QBTableAggregateArgs>): Prisma.PrismaPromise<GetQBTableAggregateType<T>>

    /**
     * Group by QBTable.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBTableGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends QBTableGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: QBTableGroupByArgs['orderBy'] }
        : { orderBy?: QBTableGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, QBTableGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetQBTableGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the QBTable model
   */
  readonly fields: QBTableFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for QBTable.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__QBTableClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    columns<T extends QBTable$columnsArgs<ExtArgs> = {}>(args?: Subset<T, QBTable$columnsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "findMany"> | Null>
    relationships<T extends QBTable$relationshipsArgs<ExtArgs> = {}>(args?: Subset<T, QBTable$relationshipsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "findMany"> | Null>
    targetRelationships<T extends QBTable$targetRelationshipsArgs<ExtArgs> = {}>(args?: Subset<T, QBTable$targetRelationshipsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the QBTable model
   */ 
  interface QBTableFieldRefs {
    readonly id: FieldRef<"QBTable", 'String'>
    readonly name: FieldRef<"QBTable", 'String'>
    readonly displayName: FieldRef<"QBTable", 'String'>
    readonly description: FieldRef<"QBTable", 'String'>
    readonly isActive: FieldRef<"QBTable", 'Boolean'>
    readonly createdAt: FieldRef<"QBTable", 'DateTime'>
    readonly updatedAt: FieldRef<"QBTable", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * QBTable findUnique
   */
  export type QBTableFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * Filter, which QBTable to fetch.
     */
    where: QBTableWhereUniqueInput
  }

  /**
   * QBTable findUniqueOrThrow
   */
  export type QBTableFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * Filter, which QBTable to fetch.
     */
    where: QBTableWhereUniqueInput
  }

  /**
   * QBTable findFirst
   */
  export type QBTableFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * Filter, which QBTable to fetch.
     */
    where?: QBTableWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBTables to fetch.
     */
    orderBy?: QBTableOrderByWithRelationInput | QBTableOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QBTables.
     */
    cursor?: QBTableWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBTables from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBTables.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QBTables.
     */
    distinct?: QBTableScalarFieldEnum | QBTableScalarFieldEnum[]
  }

  /**
   * QBTable findFirstOrThrow
   */
  export type QBTableFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * Filter, which QBTable to fetch.
     */
    where?: QBTableWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBTables to fetch.
     */
    orderBy?: QBTableOrderByWithRelationInput | QBTableOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QBTables.
     */
    cursor?: QBTableWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBTables from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBTables.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QBTables.
     */
    distinct?: QBTableScalarFieldEnum | QBTableScalarFieldEnum[]
  }

  /**
   * QBTable findMany
   */
  export type QBTableFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * Filter, which QBTables to fetch.
     */
    where?: QBTableWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBTables to fetch.
     */
    orderBy?: QBTableOrderByWithRelationInput | QBTableOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing QBTables.
     */
    cursor?: QBTableWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBTables from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBTables.
     */
    skip?: number
    distinct?: QBTableScalarFieldEnum | QBTableScalarFieldEnum[]
  }

  /**
   * QBTable create
   */
  export type QBTableCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * The data needed to create a QBTable.
     */
    data: XOR<QBTableCreateInput, QBTableUncheckedCreateInput>
  }

  /**
   * QBTable createMany
   */
  export type QBTableCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many QBTables.
     */
    data: QBTableCreateManyInput | QBTableCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * QBTable createManyAndReturn
   */
  export type QBTableCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many QBTables.
     */
    data: QBTableCreateManyInput | QBTableCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * QBTable update
   */
  export type QBTableUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * The data needed to update a QBTable.
     */
    data: XOR<QBTableUpdateInput, QBTableUncheckedUpdateInput>
    /**
     * Choose, which QBTable to update.
     */
    where: QBTableWhereUniqueInput
  }

  /**
   * QBTable updateMany
   */
  export type QBTableUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update QBTables.
     */
    data: XOR<QBTableUpdateManyMutationInput, QBTableUncheckedUpdateManyInput>
    /**
     * Filter which QBTables to update
     */
    where?: QBTableWhereInput
  }

  /**
   * QBTable upsert
   */
  export type QBTableUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * The filter to search for the QBTable to update in case it exists.
     */
    where: QBTableWhereUniqueInput
    /**
     * In case the QBTable found by the `where` argument doesn't exist, create a new QBTable with this data.
     */
    create: XOR<QBTableCreateInput, QBTableUncheckedCreateInput>
    /**
     * In case the QBTable was found with the provided `where` argument, update it with this data.
     */
    update: XOR<QBTableUpdateInput, QBTableUncheckedUpdateInput>
  }

  /**
   * QBTable delete
   */
  export type QBTableDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
    /**
     * Filter which QBTable to delete.
     */
    where: QBTableWhereUniqueInput
  }

  /**
   * QBTable deleteMany
   */
  export type QBTableDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QBTables to delete
     */
    where?: QBTableWhereInput
  }

  /**
   * QBTable.columns
   */
  export type QBTable$columnsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    where?: QBColumnWhereInput
    orderBy?: QBColumnOrderByWithRelationInput | QBColumnOrderByWithRelationInput[]
    cursor?: QBColumnWhereUniqueInput
    take?: number
    skip?: number
    distinct?: QBColumnScalarFieldEnum | QBColumnScalarFieldEnum[]
  }

  /**
   * QBTable.relationships
   */
  export type QBTable$relationshipsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    where?: QBRelationshipWhereInput
    orderBy?: QBRelationshipOrderByWithRelationInput | QBRelationshipOrderByWithRelationInput[]
    cursor?: QBRelationshipWhereUniqueInput
    take?: number
    skip?: number
    distinct?: QBRelationshipScalarFieldEnum | QBRelationshipScalarFieldEnum[]
  }

  /**
   * QBTable.targetRelationships
   */
  export type QBTable$targetRelationshipsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    where?: QBRelationshipWhereInput
    orderBy?: QBRelationshipOrderByWithRelationInput | QBRelationshipOrderByWithRelationInput[]
    cursor?: QBRelationshipWhereUniqueInput
    take?: number
    skip?: number
    distinct?: QBRelationshipScalarFieldEnum | QBRelationshipScalarFieldEnum[]
  }

  /**
   * QBTable without action
   */
  export type QBTableDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBTable
     */
    select?: QBTableSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBTableInclude<ExtArgs> | null
  }


  /**
   * Model QBColumn
   */

  export type AggregateQBColumn = {
    _count: QBColumnCountAggregateOutputType | null
    _min: QBColumnMinAggregateOutputType | null
    _max: QBColumnMaxAggregateOutputType | null
  }

  export type QBColumnMinAggregateOutputType = {
    id: string | null
    tableId: string | null
    name: string | null
    displayName: string | null
    dataType: string | null
    isNullable: boolean | null
    isPrimaryKey: boolean | null
    isForeignKey: boolean | null
    description: string | null
    createdAt: Date | null
  }

  export type QBColumnMaxAggregateOutputType = {
    id: string | null
    tableId: string | null
    name: string | null
    displayName: string | null
    dataType: string | null
    isNullable: boolean | null
    isPrimaryKey: boolean | null
    isForeignKey: boolean | null
    description: string | null
    createdAt: Date | null
  }

  export type QBColumnCountAggregateOutputType = {
    id: number
    tableId: number
    name: number
    displayName: number
    dataType: number
    isNullable: number
    isPrimaryKey: number
    isForeignKey: number
    description: number
    createdAt: number
    _all: number
  }


  export type QBColumnMinAggregateInputType = {
    id?: true
    tableId?: true
    name?: true
    displayName?: true
    dataType?: true
    isNullable?: true
    isPrimaryKey?: true
    isForeignKey?: true
    description?: true
    createdAt?: true
  }

  export type QBColumnMaxAggregateInputType = {
    id?: true
    tableId?: true
    name?: true
    displayName?: true
    dataType?: true
    isNullable?: true
    isPrimaryKey?: true
    isForeignKey?: true
    description?: true
    createdAt?: true
  }

  export type QBColumnCountAggregateInputType = {
    id?: true
    tableId?: true
    name?: true
    displayName?: true
    dataType?: true
    isNullable?: true
    isPrimaryKey?: true
    isForeignKey?: true
    description?: true
    createdAt?: true
    _all?: true
  }

  export type QBColumnAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QBColumn to aggregate.
     */
    where?: QBColumnWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBColumns to fetch.
     */
    orderBy?: QBColumnOrderByWithRelationInput | QBColumnOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: QBColumnWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBColumns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBColumns.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned QBColumns
    **/
    _count?: true | QBColumnCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: QBColumnMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: QBColumnMaxAggregateInputType
  }

  export type GetQBColumnAggregateType<T extends QBColumnAggregateArgs> = {
        [P in keyof T & keyof AggregateQBColumn]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateQBColumn[P]>
      : GetScalarType<T[P], AggregateQBColumn[P]>
  }




  export type QBColumnGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: QBColumnWhereInput
    orderBy?: QBColumnOrderByWithAggregationInput | QBColumnOrderByWithAggregationInput[]
    by: QBColumnScalarFieldEnum[] | QBColumnScalarFieldEnum
    having?: QBColumnScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: QBColumnCountAggregateInputType | true
    _min?: QBColumnMinAggregateInputType
    _max?: QBColumnMaxAggregateInputType
  }

  export type QBColumnGroupByOutputType = {
    id: string
    tableId: string
    name: string
    displayName: string
    dataType: string
    isNullable: boolean
    isPrimaryKey: boolean
    isForeignKey: boolean
    description: string | null
    createdAt: Date
    _count: QBColumnCountAggregateOutputType | null
    _min: QBColumnMinAggregateOutputType | null
    _max: QBColumnMaxAggregateOutputType | null
  }

  type GetQBColumnGroupByPayload<T extends QBColumnGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<QBColumnGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof QBColumnGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], QBColumnGroupByOutputType[P]>
            : GetScalarType<T[P], QBColumnGroupByOutputType[P]>
        }
      >
    >


  export type QBColumnSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    tableId?: boolean
    name?: boolean
    displayName?: boolean
    dataType?: boolean
    isNullable?: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: boolean
    createdAt?: boolean
    table?: boolean | QBTableDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["qBColumn"]>

  export type QBColumnSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    tableId?: boolean
    name?: boolean
    displayName?: boolean
    dataType?: boolean
    isNullable?: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: boolean
    createdAt?: boolean
    table?: boolean | QBTableDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["qBColumn"]>

  export type QBColumnSelectScalar = {
    id?: boolean
    tableId?: boolean
    name?: boolean
    displayName?: boolean
    dataType?: boolean
    isNullable?: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: boolean
    createdAt?: boolean
  }

  export type QBColumnInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    table?: boolean | QBTableDefaultArgs<ExtArgs>
  }
  export type QBColumnIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    table?: boolean | QBTableDefaultArgs<ExtArgs>
  }

  export type $QBColumnPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "QBColumn"
    objects: {
      table: Prisma.$QBTablePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      tableId: string
      name: string
      displayName: string
      dataType: string
      isNullable: boolean
      isPrimaryKey: boolean
      isForeignKey: boolean
      description: string | null
      createdAt: Date
    }, ExtArgs["result"]["qBColumn"]>
    composites: {}
  }

  type QBColumnGetPayload<S extends boolean | null | undefined | QBColumnDefaultArgs> = $Result.GetResult<Prisma.$QBColumnPayload, S>

  type QBColumnCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<QBColumnFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: QBColumnCountAggregateInputType | true
    }

  export interface QBColumnDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['QBColumn'], meta: { name: 'QBColumn' } }
    /**
     * Find zero or one QBColumn that matches the filter.
     * @param {QBColumnFindUniqueArgs} args - Arguments to find a QBColumn
     * @example
     * // Get one QBColumn
     * const qBColumn = await prisma.qBColumn.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends QBColumnFindUniqueArgs>(args: SelectSubset<T, QBColumnFindUniqueArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one QBColumn that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {QBColumnFindUniqueOrThrowArgs} args - Arguments to find a QBColumn
     * @example
     * // Get one QBColumn
     * const qBColumn = await prisma.qBColumn.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends QBColumnFindUniqueOrThrowArgs>(args: SelectSubset<T, QBColumnFindUniqueOrThrowArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first QBColumn that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBColumnFindFirstArgs} args - Arguments to find a QBColumn
     * @example
     * // Get one QBColumn
     * const qBColumn = await prisma.qBColumn.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends QBColumnFindFirstArgs>(args?: SelectSubset<T, QBColumnFindFirstArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first QBColumn that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBColumnFindFirstOrThrowArgs} args - Arguments to find a QBColumn
     * @example
     * // Get one QBColumn
     * const qBColumn = await prisma.qBColumn.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends QBColumnFindFirstOrThrowArgs>(args?: SelectSubset<T, QBColumnFindFirstOrThrowArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more QBColumns that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBColumnFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all QBColumns
     * const qBColumns = await prisma.qBColumn.findMany()
     * 
     * // Get first 10 QBColumns
     * const qBColumns = await prisma.qBColumn.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const qBColumnWithIdOnly = await prisma.qBColumn.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends QBColumnFindManyArgs>(args?: SelectSubset<T, QBColumnFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a QBColumn.
     * @param {QBColumnCreateArgs} args - Arguments to create a QBColumn.
     * @example
     * // Create one QBColumn
     * const QBColumn = await prisma.qBColumn.create({
     *   data: {
     *     // ... data to create a QBColumn
     *   }
     * })
     * 
     */
    create<T extends QBColumnCreateArgs>(args: SelectSubset<T, QBColumnCreateArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many QBColumns.
     * @param {QBColumnCreateManyArgs} args - Arguments to create many QBColumns.
     * @example
     * // Create many QBColumns
     * const qBColumn = await prisma.qBColumn.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends QBColumnCreateManyArgs>(args?: SelectSubset<T, QBColumnCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many QBColumns and returns the data saved in the database.
     * @param {QBColumnCreateManyAndReturnArgs} args - Arguments to create many QBColumns.
     * @example
     * // Create many QBColumns
     * const qBColumn = await prisma.qBColumn.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many QBColumns and only return the `id`
     * const qBColumnWithIdOnly = await prisma.qBColumn.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends QBColumnCreateManyAndReturnArgs>(args?: SelectSubset<T, QBColumnCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a QBColumn.
     * @param {QBColumnDeleteArgs} args - Arguments to delete one QBColumn.
     * @example
     * // Delete one QBColumn
     * const QBColumn = await prisma.qBColumn.delete({
     *   where: {
     *     // ... filter to delete one QBColumn
     *   }
     * })
     * 
     */
    delete<T extends QBColumnDeleteArgs>(args: SelectSubset<T, QBColumnDeleteArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one QBColumn.
     * @param {QBColumnUpdateArgs} args - Arguments to update one QBColumn.
     * @example
     * // Update one QBColumn
     * const qBColumn = await prisma.qBColumn.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends QBColumnUpdateArgs>(args: SelectSubset<T, QBColumnUpdateArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more QBColumns.
     * @param {QBColumnDeleteManyArgs} args - Arguments to filter QBColumns to delete.
     * @example
     * // Delete a few QBColumns
     * const { count } = await prisma.qBColumn.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends QBColumnDeleteManyArgs>(args?: SelectSubset<T, QBColumnDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more QBColumns.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBColumnUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many QBColumns
     * const qBColumn = await prisma.qBColumn.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends QBColumnUpdateManyArgs>(args: SelectSubset<T, QBColumnUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one QBColumn.
     * @param {QBColumnUpsertArgs} args - Arguments to update or create a QBColumn.
     * @example
     * // Update or create a QBColumn
     * const qBColumn = await prisma.qBColumn.upsert({
     *   create: {
     *     // ... data to create a QBColumn
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the QBColumn we want to update
     *   }
     * })
     */
    upsert<T extends QBColumnUpsertArgs>(args: SelectSubset<T, QBColumnUpsertArgs<ExtArgs>>): Prisma__QBColumnClient<$Result.GetResult<Prisma.$QBColumnPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of QBColumns.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBColumnCountArgs} args - Arguments to filter QBColumns to count.
     * @example
     * // Count the number of QBColumns
     * const count = await prisma.qBColumn.count({
     *   where: {
     *     // ... the filter for the QBColumns we want to count
     *   }
     * })
    **/
    count<T extends QBColumnCountArgs>(
      args?: Subset<T, QBColumnCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], QBColumnCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a QBColumn.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBColumnAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends QBColumnAggregateArgs>(args: Subset<T, QBColumnAggregateArgs>): Prisma.PrismaPromise<GetQBColumnAggregateType<T>>

    /**
     * Group by QBColumn.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBColumnGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends QBColumnGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: QBColumnGroupByArgs['orderBy'] }
        : { orderBy?: QBColumnGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, QBColumnGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetQBColumnGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the QBColumn model
   */
  readonly fields: QBColumnFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for QBColumn.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__QBColumnClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    table<T extends QBTableDefaultArgs<ExtArgs> = {}>(args?: Subset<T, QBTableDefaultArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the QBColumn model
   */ 
  interface QBColumnFieldRefs {
    readonly id: FieldRef<"QBColumn", 'String'>
    readonly tableId: FieldRef<"QBColumn", 'String'>
    readonly name: FieldRef<"QBColumn", 'String'>
    readonly displayName: FieldRef<"QBColumn", 'String'>
    readonly dataType: FieldRef<"QBColumn", 'String'>
    readonly isNullable: FieldRef<"QBColumn", 'Boolean'>
    readonly isPrimaryKey: FieldRef<"QBColumn", 'Boolean'>
    readonly isForeignKey: FieldRef<"QBColumn", 'Boolean'>
    readonly description: FieldRef<"QBColumn", 'String'>
    readonly createdAt: FieldRef<"QBColumn", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * QBColumn findUnique
   */
  export type QBColumnFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * Filter, which QBColumn to fetch.
     */
    where: QBColumnWhereUniqueInput
  }

  /**
   * QBColumn findUniqueOrThrow
   */
  export type QBColumnFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * Filter, which QBColumn to fetch.
     */
    where: QBColumnWhereUniqueInput
  }

  /**
   * QBColumn findFirst
   */
  export type QBColumnFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * Filter, which QBColumn to fetch.
     */
    where?: QBColumnWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBColumns to fetch.
     */
    orderBy?: QBColumnOrderByWithRelationInput | QBColumnOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QBColumns.
     */
    cursor?: QBColumnWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBColumns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBColumns.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QBColumns.
     */
    distinct?: QBColumnScalarFieldEnum | QBColumnScalarFieldEnum[]
  }

  /**
   * QBColumn findFirstOrThrow
   */
  export type QBColumnFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * Filter, which QBColumn to fetch.
     */
    where?: QBColumnWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBColumns to fetch.
     */
    orderBy?: QBColumnOrderByWithRelationInput | QBColumnOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QBColumns.
     */
    cursor?: QBColumnWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBColumns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBColumns.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QBColumns.
     */
    distinct?: QBColumnScalarFieldEnum | QBColumnScalarFieldEnum[]
  }

  /**
   * QBColumn findMany
   */
  export type QBColumnFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * Filter, which QBColumns to fetch.
     */
    where?: QBColumnWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBColumns to fetch.
     */
    orderBy?: QBColumnOrderByWithRelationInput | QBColumnOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing QBColumns.
     */
    cursor?: QBColumnWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBColumns from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBColumns.
     */
    skip?: number
    distinct?: QBColumnScalarFieldEnum | QBColumnScalarFieldEnum[]
  }

  /**
   * QBColumn create
   */
  export type QBColumnCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * The data needed to create a QBColumn.
     */
    data: XOR<QBColumnCreateInput, QBColumnUncheckedCreateInput>
  }

  /**
   * QBColumn createMany
   */
  export type QBColumnCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many QBColumns.
     */
    data: QBColumnCreateManyInput | QBColumnCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * QBColumn createManyAndReturn
   */
  export type QBColumnCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many QBColumns.
     */
    data: QBColumnCreateManyInput | QBColumnCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * QBColumn update
   */
  export type QBColumnUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * The data needed to update a QBColumn.
     */
    data: XOR<QBColumnUpdateInput, QBColumnUncheckedUpdateInput>
    /**
     * Choose, which QBColumn to update.
     */
    where: QBColumnWhereUniqueInput
  }

  /**
   * QBColumn updateMany
   */
  export type QBColumnUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update QBColumns.
     */
    data: XOR<QBColumnUpdateManyMutationInput, QBColumnUncheckedUpdateManyInput>
    /**
     * Filter which QBColumns to update
     */
    where?: QBColumnWhereInput
  }

  /**
   * QBColumn upsert
   */
  export type QBColumnUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * The filter to search for the QBColumn to update in case it exists.
     */
    where: QBColumnWhereUniqueInput
    /**
     * In case the QBColumn found by the `where` argument doesn't exist, create a new QBColumn with this data.
     */
    create: XOR<QBColumnCreateInput, QBColumnUncheckedCreateInput>
    /**
     * In case the QBColumn was found with the provided `where` argument, update it with this data.
     */
    update: XOR<QBColumnUpdateInput, QBColumnUncheckedUpdateInput>
  }

  /**
   * QBColumn delete
   */
  export type QBColumnDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
    /**
     * Filter which QBColumn to delete.
     */
    where: QBColumnWhereUniqueInput
  }

  /**
   * QBColumn deleteMany
   */
  export type QBColumnDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QBColumns to delete
     */
    where?: QBColumnWhereInput
  }

  /**
   * QBColumn without action
   */
  export type QBColumnDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBColumn
     */
    select?: QBColumnSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBColumnInclude<ExtArgs> | null
  }


  /**
   * Model QBRelationship
   */

  export type AggregateQBRelationship = {
    _count: QBRelationshipCountAggregateOutputType | null
    _min: QBRelationshipMinAggregateOutputType | null
    _max: QBRelationshipMaxAggregateOutputType | null
  }

  export type QBRelationshipMinAggregateOutputType = {
    id: string | null
    fromTableId: string | null
    toTableId: string | null
    fromColumn: string | null
    toColumn: string | null
    relationshipType: $Enums.RelationshipType | null
    createdAt: Date | null
  }

  export type QBRelationshipMaxAggregateOutputType = {
    id: string | null
    fromTableId: string | null
    toTableId: string | null
    fromColumn: string | null
    toColumn: string | null
    relationshipType: $Enums.RelationshipType | null
    createdAt: Date | null
  }

  export type QBRelationshipCountAggregateOutputType = {
    id: number
    fromTableId: number
    toTableId: number
    fromColumn: number
    toColumn: number
    relationshipType: number
    createdAt: number
    _all: number
  }


  export type QBRelationshipMinAggregateInputType = {
    id?: true
    fromTableId?: true
    toTableId?: true
    fromColumn?: true
    toColumn?: true
    relationshipType?: true
    createdAt?: true
  }

  export type QBRelationshipMaxAggregateInputType = {
    id?: true
    fromTableId?: true
    toTableId?: true
    fromColumn?: true
    toColumn?: true
    relationshipType?: true
    createdAt?: true
  }

  export type QBRelationshipCountAggregateInputType = {
    id?: true
    fromTableId?: true
    toTableId?: true
    fromColumn?: true
    toColumn?: true
    relationshipType?: true
    createdAt?: true
    _all?: true
  }

  export type QBRelationshipAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QBRelationship to aggregate.
     */
    where?: QBRelationshipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBRelationships to fetch.
     */
    orderBy?: QBRelationshipOrderByWithRelationInput | QBRelationshipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: QBRelationshipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBRelationships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBRelationships.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned QBRelationships
    **/
    _count?: true | QBRelationshipCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: QBRelationshipMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: QBRelationshipMaxAggregateInputType
  }

  export type GetQBRelationshipAggregateType<T extends QBRelationshipAggregateArgs> = {
        [P in keyof T & keyof AggregateQBRelationship]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateQBRelationship[P]>
      : GetScalarType<T[P], AggregateQBRelationship[P]>
  }




  export type QBRelationshipGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: QBRelationshipWhereInput
    orderBy?: QBRelationshipOrderByWithAggregationInput | QBRelationshipOrderByWithAggregationInput[]
    by: QBRelationshipScalarFieldEnum[] | QBRelationshipScalarFieldEnum
    having?: QBRelationshipScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: QBRelationshipCountAggregateInputType | true
    _min?: QBRelationshipMinAggregateInputType
    _max?: QBRelationshipMaxAggregateInputType
  }

  export type QBRelationshipGroupByOutputType = {
    id: string
    fromTableId: string
    toTableId: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt: Date
    _count: QBRelationshipCountAggregateOutputType | null
    _min: QBRelationshipMinAggregateOutputType | null
    _max: QBRelationshipMaxAggregateOutputType | null
  }

  type GetQBRelationshipGroupByPayload<T extends QBRelationshipGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<QBRelationshipGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof QBRelationshipGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], QBRelationshipGroupByOutputType[P]>
            : GetScalarType<T[P], QBRelationshipGroupByOutputType[P]>
        }
      >
    >


  export type QBRelationshipSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    fromTableId?: boolean
    toTableId?: boolean
    fromColumn?: boolean
    toColumn?: boolean
    relationshipType?: boolean
    createdAt?: boolean
    fromTable?: boolean | QBTableDefaultArgs<ExtArgs>
    toTable?: boolean | QBTableDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["qBRelationship"]>

  export type QBRelationshipSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    fromTableId?: boolean
    toTableId?: boolean
    fromColumn?: boolean
    toColumn?: boolean
    relationshipType?: boolean
    createdAt?: boolean
    fromTable?: boolean | QBTableDefaultArgs<ExtArgs>
    toTable?: boolean | QBTableDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["qBRelationship"]>

  export type QBRelationshipSelectScalar = {
    id?: boolean
    fromTableId?: boolean
    toTableId?: boolean
    fromColumn?: boolean
    toColumn?: boolean
    relationshipType?: boolean
    createdAt?: boolean
  }

  export type QBRelationshipInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    fromTable?: boolean | QBTableDefaultArgs<ExtArgs>
    toTable?: boolean | QBTableDefaultArgs<ExtArgs>
  }
  export type QBRelationshipIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    fromTable?: boolean | QBTableDefaultArgs<ExtArgs>
    toTable?: boolean | QBTableDefaultArgs<ExtArgs>
  }

  export type $QBRelationshipPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "QBRelationship"
    objects: {
      fromTable: Prisma.$QBTablePayload<ExtArgs>
      toTable: Prisma.$QBTablePayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      fromTableId: string
      toTableId: string
      fromColumn: string
      toColumn: string
      relationshipType: $Enums.RelationshipType
      createdAt: Date
    }, ExtArgs["result"]["qBRelationship"]>
    composites: {}
  }

  type QBRelationshipGetPayload<S extends boolean | null | undefined | QBRelationshipDefaultArgs> = $Result.GetResult<Prisma.$QBRelationshipPayload, S>

  type QBRelationshipCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<QBRelationshipFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: QBRelationshipCountAggregateInputType | true
    }

  export interface QBRelationshipDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['QBRelationship'], meta: { name: 'QBRelationship' } }
    /**
     * Find zero or one QBRelationship that matches the filter.
     * @param {QBRelationshipFindUniqueArgs} args - Arguments to find a QBRelationship
     * @example
     * // Get one QBRelationship
     * const qBRelationship = await prisma.qBRelationship.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends QBRelationshipFindUniqueArgs>(args: SelectSubset<T, QBRelationshipFindUniqueArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one QBRelationship that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {QBRelationshipFindUniqueOrThrowArgs} args - Arguments to find a QBRelationship
     * @example
     * // Get one QBRelationship
     * const qBRelationship = await prisma.qBRelationship.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends QBRelationshipFindUniqueOrThrowArgs>(args: SelectSubset<T, QBRelationshipFindUniqueOrThrowArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first QBRelationship that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBRelationshipFindFirstArgs} args - Arguments to find a QBRelationship
     * @example
     * // Get one QBRelationship
     * const qBRelationship = await prisma.qBRelationship.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends QBRelationshipFindFirstArgs>(args?: SelectSubset<T, QBRelationshipFindFirstArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first QBRelationship that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBRelationshipFindFirstOrThrowArgs} args - Arguments to find a QBRelationship
     * @example
     * // Get one QBRelationship
     * const qBRelationship = await prisma.qBRelationship.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends QBRelationshipFindFirstOrThrowArgs>(args?: SelectSubset<T, QBRelationshipFindFirstOrThrowArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more QBRelationships that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBRelationshipFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all QBRelationships
     * const qBRelationships = await prisma.qBRelationship.findMany()
     * 
     * // Get first 10 QBRelationships
     * const qBRelationships = await prisma.qBRelationship.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const qBRelationshipWithIdOnly = await prisma.qBRelationship.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends QBRelationshipFindManyArgs>(args?: SelectSubset<T, QBRelationshipFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a QBRelationship.
     * @param {QBRelationshipCreateArgs} args - Arguments to create a QBRelationship.
     * @example
     * // Create one QBRelationship
     * const QBRelationship = await prisma.qBRelationship.create({
     *   data: {
     *     // ... data to create a QBRelationship
     *   }
     * })
     * 
     */
    create<T extends QBRelationshipCreateArgs>(args: SelectSubset<T, QBRelationshipCreateArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many QBRelationships.
     * @param {QBRelationshipCreateManyArgs} args - Arguments to create many QBRelationships.
     * @example
     * // Create many QBRelationships
     * const qBRelationship = await prisma.qBRelationship.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends QBRelationshipCreateManyArgs>(args?: SelectSubset<T, QBRelationshipCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many QBRelationships and returns the data saved in the database.
     * @param {QBRelationshipCreateManyAndReturnArgs} args - Arguments to create many QBRelationships.
     * @example
     * // Create many QBRelationships
     * const qBRelationship = await prisma.qBRelationship.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many QBRelationships and only return the `id`
     * const qBRelationshipWithIdOnly = await prisma.qBRelationship.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends QBRelationshipCreateManyAndReturnArgs>(args?: SelectSubset<T, QBRelationshipCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a QBRelationship.
     * @param {QBRelationshipDeleteArgs} args - Arguments to delete one QBRelationship.
     * @example
     * // Delete one QBRelationship
     * const QBRelationship = await prisma.qBRelationship.delete({
     *   where: {
     *     // ... filter to delete one QBRelationship
     *   }
     * })
     * 
     */
    delete<T extends QBRelationshipDeleteArgs>(args: SelectSubset<T, QBRelationshipDeleteArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one QBRelationship.
     * @param {QBRelationshipUpdateArgs} args - Arguments to update one QBRelationship.
     * @example
     * // Update one QBRelationship
     * const qBRelationship = await prisma.qBRelationship.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends QBRelationshipUpdateArgs>(args: SelectSubset<T, QBRelationshipUpdateArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more QBRelationships.
     * @param {QBRelationshipDeleteManyArgs} args - Arguments to filter QBRelationships to delete.
     * @example
     * // Delete a few QBRelationships
     * const { count } = await prisma.qBRelationship.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends QBRelationshipDeleteManyArgs>(args?: SelectSubset<T, QBRelationshipDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more QBRelationships.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBRelationshipUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many QBRelationships
     * const qBRelationship = await prisma.qBRelationship.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends QBRelationshipUpdateManyArgs>(args: SelectSubset<T, QBRelationshipUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one QBRelationship.
     * @param {QBRelationshipUpsertArgs} args - Arguments to update or create a QBRelationship.
     * @example
     * // Update or create a QBRelationship
     * const qBRelationship = await prisma.qBRelationship.upsert({
     *   create: {
     *     // ... data to create a QBRelationship
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the QBRelationship we want to update
     *   }
     * })
     */
    upsert<T extends QBRelationshipUpsertArgs>(args: SelectSubset<T, QBRelationshipUpsertArgs<ExtArgs>>): Prisma__QBRelationshipClient<$Result.GetResult<Prisma.$QBRelationshipPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of QBRelationships.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBRelationshipCountArgs} args - Arguments to filter QBRelationships to count.
     * @example
     * // Count the number of QBRelationships
     * const count = await prisma.qBRelationship.count({
     *   where: {
     *     // ... the filter for the QBRelationships we want to count
     *   }
     * })
    **/
    count<T extends QBRelationshipCountArgs>(
      args?: Subset<T, QBRelationshipCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], QBRelationshipCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a QBRelationship.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBRelationshipAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends QBRelationshipAggregateArgs>(args: Subset<T, QBRelationshipAggregateArgs>): Prisma.PrismaPromise<GetQBRelationshipAggregateType<T>>

    /**
     * Group by QBRelationship.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {QBRelationshipGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends QBRelationshipGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: QBRelationshipGroupByArgs['orderBy'] }
        : { orderBy?: QBRelationshipGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, QBRelationshipGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetQBRelationshipGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the QBRelationship model
   */
  readonly fields: QBRelationshipFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for QBRelationship.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__QBRelationshipClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    fromTable<T extends QBTableDefaultArgs<ExtArgs> = {}>(args?: Subset<T, QBTableDefaultArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    toTable<T extends QBTableDefaultArgs<ExtArgs> = {}>(args?: Subset<T, QBTableDefaultArgs<ExtArgs>>): Prisma__QBTableClient<$Result.GetResult<Prisma.$QBTablePayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the QBRelationship model
   */ 
  interface QBRelationshipFieldRefs {
    readonly id: FieldRef<"QBRelationship", 'String'>
    readonly fromTableId: FieldRef<"QBRelationship", 'String'>
    readonly toTableId: FieldRef<"QBRelationship", 'String'>
    readonly fromColumn: FieldRef<"QBRelationship", 'String'>
    readonly toColumn: FieldRef<"QBRelationship", 'String'>
    readonly relationshipType: FieldRef<"QBRelationship", 'RelationshipType'>
    readonly createdAt: FieldRef<"QBRelationship", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * QBRelationship findUnique
   */
  export type QBRelationshipFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * Filter, which QBRelationship to fetch.
     */
    where: QBRelationshipWhereUniqueInput
  }

  /**
   * QBRelationship findUniqueOrThrow
   */
  export type QBRelationshipFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * Filter, which QBRelationship to fetch.
     */
    where: QBRelationshipWhereUniqueInput
  }

  /**
   * QBRelationship findFirst
   */
  export type QBRelationshipFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * Filter, which QBRelationship to fetch.
     */
    where?: QBRelationshipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBRelationships to fetch.
     */
    orderBy?: QBRelationshipOrderByWithRelationInput | QBRelationshipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QBRelationships.
     */
    cursor?: QBRelationshipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBRelationships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBRelationships.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QBRelationships.
     */
    distinct?: QBRelationshipScalarFieldEnum | QBRelationshipScalarFieldEnum[]
  }

  /**
   * QBRelationship findFirstOrThrow
   */
  export type QBRelationshipFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * Filter, which QBRelationship to fetch.
     */
    where?: QBRelationshipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBRelationships to fetch.
     */
    orderBy?: QBRelationshipOrderByWithRelationInput | QBRelationshipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for QBRelationships.
     */
    cursor?: QBRelationshipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBRelationships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBRelationships.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of QBRelationships.
     */
    distinct?: QBRelationshipScalarFieldEnum | QBRelationshipScalarFieldEnum[]
  }

  /**
   * QBRelationship findMany
   */
  export type QBRelationshipFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * Filter, which QBRelationships to fetch.
     */
    where?: QBRelationshipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of QBRelationships to fetch.
     */
    orderBy?: QBRelationshipOrderByWithRelationInput | QBRelationshipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing QBRelationships.
     */
    cursor?: QBRelationshipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` QBRelationships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` QBRelationships.
     */
    skip?: number
    distinct?: QBRelationshipScalarFieldEnum | QBRelationshipScalarFieldEnum[]
  }

  /**
   * QBRelationship create
   */
  export type QBRelationshipCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * The data needed to create a QBRelationship.
     */
    data: XOR<QBRelationshipCreateInput, QBRelationshipUncheckedCreateInput>
  }

  /**
   * QBRelationship createMany
   */
  export type QBRelationshipCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many QBRelationships.
     */
    data: QBRelationshipCreateManyInput | QBRelationshipCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * QBRelationship createManyAndReturn
   */
  export type QBRelationshipCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many QBRelationships.
     */
    data: QBRelationshipCreateManyInput | QBRelationshipCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * QBRelationship update
   */
  export type QBRelationshipUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * The data needed to update a QBRelationship.
     */
    data: XOR<QBRelationshipUpdateInput, QBRelationshipUncheckedUpdateInput>
    /**
     * Choose, which QBRelationship to update.
     */
    where: QBRelationshipWhereUniqueInput
  }

  /**
   * QBRelationship updateMany
   */
  export type QBRelationshipUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update QBRelationships.
     */
    data: XOR<QBRelationshipUpdateManyMutationInput, QBRelationshipUncheckedUpdateManyInput>
    /**
     * Filter which QBRelationships to update
     */
    where?: QBRelationshipWhereInput
  }

  /**
   * QBRelationship upsert
   */
  export type QBRelationshipUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * The filter to search for the QBRelationship to update in case it exists.
     */
    where: QBRelationshipWhereUniqueInput
    /**
     * In case the QBRelationship found by the `where` argument doesn't exist, create a new QBRelationship with this data.
     */
    create: XOR<QBRelationshipCreateInput, QBRelationshipUncheckedCreateInput>
    /**
     * In case the QBRelationship was found with the provided `where` argument, update it with this data.
     */
    update: XOR<QBRelationshipUpdateInput, QBRelationshipUncheckedUpdateInput>
  }

  /**
   * QBRelationship delete
   */
  export type QBRelationshipDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
    /**
     * Filter which QBRelationship to delete.
     */
    where: QBRelationshipWhereUniqueInput
  }

  /**
   * QBRelationship deleteMany
   */
  export type QBRelationshipDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which QBRelationships to delete
     */
    where?: QBRelationshipWhereInput
  }

  /**
   * QBRelationship without action
   */
  export type QBRelationshipDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the QBRelationship
     */
    select?: QBRelationshipSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: QBRelationshipInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const UserScalarFieldEnum: {
    id: 'id',
    email: 'email',
    password: 'password',
    firstName: 'firstName',
    lastName: 'lastName',
    roleId: 'roleId',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum]


  export const RoleScalarFieldEnum: {
    id: 'id',
    name: 'name',
    description: 'description',
    createdAt: 'createdAt'
  };

  export type RoleScalarFieldEnum = (typeof RoleScalarFieldEnum)[keyof typeof RoleScalarFieldEnum]


  export const PermissionScalarFieldEnum: {
    id: 'id',
    roleId: 'roleId',
    tableName: 'tableName',
    columnName: 'columnName',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type PermissionScalarFieldEnum = (typeof PermissionScalarFieldEnum)[keyof typeof PermissionScalarFieldEnum]


  export const SavedQueryScalarFieldEnum: {
    id: 'id',
    name: 'name',
    description: 'description',
    queryJson: 'queryJson',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type SavedQueryScalarFieldEnum = (typeof SavedQueryScalarFieldEnum)[keyof typeof SavedQueryScalarFieldEnum]


  export const QueryLogScalarFieldEnum: {
    id: 'id',
    queryJson: 'queryJson',
    executionTime: 'executionTime',
    rowCount: 'rowCount',
    success: 'success',
    errorMessage: 'errorMessage',
    createdAt: 'createdAt'
  };

  export type QueryLogScalarFieldEnum = (typeof QueryLogScalarFieldEnum)[keyof typeof QueryLogScalarFieldEnum]


  export const ExportScalarFieldEnum: {
    id: 'id',
    format: 'format',
    rowCount: 'rowCount',
    fileSize: 'fileSize',
    downloadUrl: 'downloadUrl',
    expiresAt: 'expiresAt',
    createdAt: 'createdAt'
  };

  export type ExportScalarFieldEnum = (typeof ExportScalarFieldEnum)[keyof typeof ExportScalarFieldEnum]


  export const QBTableScalarFieldEnum: {
    id: 'id',
    name: 'name',
    displayName: 'displayName',
    description: 'description',
    isActive: 'isActive',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type QBTableScalarFieldEnum = (typeof QBTableScalarFieldEnum)[keyof typeof QBTableScalarFieldEnum]


  export const QBColumnScalarFieldEnum: {
    id: 'id',
    tableId: 'tableId',
    name: 'name',
    displayName: 'displayName',
    dataType: 'dataType',
    isNullable: 'isNullable',
    isPrimaryKey: 'isPrimaryKey',
    isForeignKey: 'isForeignKey',
    description: 'description',
    createdAt: 'createdAt'
  };

  export type QBColumnScalarFieldEnum = (typeof QBColumnScalarFieldEnum)[keyof typeof QBColumnScalarFieldEnum]


  export const QBRelationshipScalarFieldEnum: {
    id: 'id',
    fromTableId: 'fromTableId',
    toTableId: 'toTableId',
    fromColumn: 'fromColumn',
    toColumn: 'toColumn',
    relationshipType: 'relationshipType',
    createdAt: 'createdAt'
  };

  export type QBRelationshipScalarFieldEnum = (typeof QBRelationshipScalarFieldEnum)[keyof typeof QBRelationshipScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const JsonNullValueInput: {
    JsonNull: typeof JsonNull
  };

  export type JsonNullValueInput = (typeof JsonNullValueInput)[keyof typeof JsonNullValueInput]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  /**
   * Field references 
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'PermissionAction'
   */
  export type EnumPermissionActionFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'PermissionAction'>
    


  /**
   * Reference to a field of type 'PermissionAction[]'
   */
  export type ListEnumPermissionActionFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'PermissionAction[]'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'ExportFormat'
   */
  export type EnumExportFormatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ExportFormat'>
    


  /**
   * Reference to a field of type 'ExportFormat[]'
   */
  export type ListEnumExportFormatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'ExportFormat[]'>
    


  /**
   * Reference to a field of type 'RelationshipType'
   */
  export type EnumRelationshipTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RelationshipType'>
    


  /**
   * Reference to a field of type 'RelationshipType[]'
   */
  export type ListEnumRelationshipTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RelationshipType[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    
  /**
   * Deep Input Types
   */


  export type UserWhereInput = {
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    id?: StringFilter<"User"> | string
    email?: StringFilter<"User"> | string
    password?: StringFilter<"User"> | string
    firstName?: StringFilter<"User"> | string
    lastName?: StringFilter<"User"> | string
    roleId?: StringFilter<"User"> | string
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    role?: XOR<RoleRelationFilter, RoleWhereInput>
  }

  export type UserOrderByWithRelationInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    roleId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    role?: RoleOrderByWithRelationInput
  }

  export type UserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    email?: string
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    password?: StringFilter<"User"> | string
    firstName?: StringFilter<"User"> | string
    lastName?: StringFilter<"User"> | string
    roleId?: StringFilter<"User"> | string
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    role?: XOR<RoleRelationFilter, RoleWhereInput>
  }, "id" | "email">

  export type UserOrderByWithAggregationInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    roleId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: UserCountOrderByAggregateInput
    _max?: UserMaxOrderByAggregateInput
    _min?: UserMinOrderByAggregateInput
  }

  export type UserScalarWhereWithAggregatesInput = {
    AND?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    OR?: UserScalarWhereWithAggregatesInput[]
    NOT?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"User"> | string
    email?: StringWithAggregatesFilter<"User"> | string
    password?: StringWithAggregatesFilter<"User"> | string
    firstName?: StringWithAggregatesFilter<"User"> | string
    lastName?: StringWithAggregatesFilter<"User"> | string
    roleId?: StringWithAggregatesFilter<"User"> | string
    createdAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
  }

  export type RoleWhereInput = {
    AND?: RoleWhereInput | RoleWhereInput[]
    OR?: RoleWhereInput[]
    NOT?: RoleWhereInput | RoleWhereInput[]
    id?: StringFilter<"Role"> | string
    name?: StringFilter<"Role"> | string
    description?: StringNullableFilter<"Role"> | string | null
    createdAt?: DateTimeFilter<"Role"> | Date | string
    users?: UserListRelationFilter
    permissions?: PermissionListRelationFilter
  }

  export type RoleOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    users?: UserOrderByRelationAggregateInput
    permissions?: PermissionOrderByRelationAggregateInput
  }

  export type RoleWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    name?: string
    AND?: RoleWhereInput | RoleWhereInput[]
    OR?: RoleWhereInput[]
    NOT?: RoleWhereInput | RoleWhereInput[]
    description?: StringNullableFilter<"Role"> | string | null
    createdAt?: DateTimeFilter<"Role"> | Date | string
    users?: UserListRelationFilter
    permissions?: PermissionListRelationFilter
  }, "id" | "name">

  export type RoleOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: RoleCountOrderByAggregateInput
    _max?: RoleMaxOrderByAggregateInput
    _min?: RoleMinOrderByAggregateInput
  }

  export type RoleScalarWhereWithAggregatesInput = {
    AND?: RoleScalarWhereWithAggregatesInput | RoleScalarWhereWithAggregatesInput[]
    OR?: RoleScalarWhereWithAggregatesInput[]
    NOT?: RoleScalarWhereWithAggregatesInput | RoleScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Role"> | string
    name?: StringWithAggregatesFilter<"Role"> | string
    description?: StringNullableWithAggregatesFilter<"Role"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Role"> | Date | string
  }

  export type PermissionWhereInput = {
    AND?: PermissionWhereInput | PermissionWhereInput[]
    OR?: PermissionWhereInput[]
    NOT?: PermissionWhereInput | PermissionWhereInput[]
    id?: StringFilter<"Permission"> | string
    roleId?: StringFilter<"Permission"> | string
    tableName?: StringFilter<"Permission"> | string
    columnName?: StringNullableFilter<"Permission"> | string | null
    action?: EnumPermissionActionFilter<"Permission"> | $Enums.PermissionAction
    createdAt?: DateTimeFilter<"Permission"> | Date | string
    role?: XOR<RoleRelationFilter, RoleWhereInput>
  }

  export type PermissionOrderByWithRelationInput = {
    id?: SortOrder
    roleId?: SortOrder
    tableName?: SortOrder
    columnName?: SortOrderInput | SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    role?: RoleOrderByWithRelationInput
  }

  export type PermissionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    roleId_tableName_columnName_action?: PermissionRoleIdTableNameColumnNameActionCompoundUniqueInput
    AND?: PermissionWhereInput | PermissionWhereInput[]
    OR?: PermissionWhereInput[]
    NOT?: PermissionWhereInput | PermissionWhereInput[]
    roleId?: StringFilter<"Permission"> | string
    tableName?: StringFilter<"Permission"> | string
    columnName?: StringNullableFilter<"Permission"> | string | null
    action?: EnumPermissionActionFilter<"Permission"> | $Enums.PermissionAction
    createdAt?: DateTimeFilter<"Permission"> | Date | string
    role?: XOR<RoleRelationFilter, RoleWhereInput>
  }, "id" | "roleId_tableName_columnName_action">

  export type PermissionOrderByWithAggregationInput = {
    id?: SortOrder
    roleId?: SortOrder
    tableName?: SortOrder
    columnName?: SortOrderInput | SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: PermissionCountOrderByAggregateInput
    _max?: PermissionMaxOrderByAggregateInput
    _min?: PermissionMinOrderByAggregateInput
  }

  export type PermissionScalarWhereWithAggregatesInput = {
    AND?: PermissionScalarWhereWithAggregatesInput | PermissionScalarWhereWithAggregatesInput[]
    OR?: PermissionScalarWhereWithAggregatesInput[]
    NOT?: PermissionScalarWhereWithAggregatesInput | PermissionScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Permission"> | string
    roleId?: StringWithAggregatesFilter<"Permission"> | string
    tableName?: StringWithAggregatesFilter<"Permission"> | string
    columnName?: StringNullableWithAggregatesFilter<"Permission"> | string | null
    action?: EnumPermissionActionWithAggregatesFilter<"Permission"> | $Enums.PermissionAction
    createdAt?: DateTimeWithAggregatesFilter<"Permission"> | Date | string
  }

  export type SavedQueryWhereInput = {
    AND?: SavedQueryWhereInput | SavedQueryWhereInput[]
    OR?: SavedQueryWhereInput[]
    NOT?: SavedQueryWhereInput | SavedQueryWhereInput[]
    id?: StringFilter<"SavedQuery"> | string
    name?: StringFilter<"SavedQuery"> | string
    description?: StringNullableFilter<"SavedQuery"> | string | null
    queryJson?: JsonFilter<"SavedQuery">
    createdAt?: DateTimeFilter<"SavedQuery"> | Date | string
    updatedAt?: DateTimeFilter<"SavedQuery"> | Date | string
  }

  export type SavedQueryOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrderInput | SortOrder
    queryJson?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SavedQueryWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: SavedQueryWhereInput | SavedQueryWhereInput[]
    OR?: SavedQueryWhereInput[]
    NOT?: SavedQueryWhereInput | SavedQueryWhereInput[]
    name?: StringFilter<"SavedQuery"> | string
    description?: StringNullableFilter<"SavedQuery"> | string | null
    queryJson?: JsonFilter<"SavedQuery">
    createdAt?: DateTimeFilter<"SavedQuery"> | Date | string
    updatedAt?: DateTimeFilter<"SavedQuery"> | Date | string
  }, "id">

  export type SavedQueryOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrderInput | SortOrder
    queryJson?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: SavedQueryCountOrderByAggregateInput
    _max?: SavedQueryMaxOrderByAggregateInput
    _min?: SavedQueryMinOrderByAggregateInput
  }

  export type SavedQueryScalarWhereWithAggregatesInput = {
    AND?: SavedQueryScalarWhereWithAggregatesInput | SavedQueryScalarWhereWithAggregatesInput[]
    OR?: SavedQueryScalarWhereWithAggregatesInput[]
    NOT?: SavedQueryScalarWhereWithAggregatesInput | SavedQueryScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"SavedQuery"> | string
    name?: StringWithAggregatesFilter<"SavedQuery"> | string
    description?: StringNullableWithAggregatesFilter<"SavedQuery"> | string | null
    queryJson?: JsonWithAggregatesFilter<"SavedQuery">
    createdAt?: DateTimeWithAggregatesFilter<"SavedQuery"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"SavedQuery"> | Date | string
  }

  export type QueryLogWhereInput = {
    AND?: QueryLogWhereInput | QueryLogWhereInput[]
    OR?: QueryLogWhereInput[]
    NOT?: QueryLogWhereInput | QueryLogWhereInput[]
    id?: StringFilter<"QueryLog"> | string
    queryJson?: JsonFilter<"QueryLog">
    executionTime?: IntFilter<"QueryLog"> | number
    rowCount?: IntFilter<"QueryLog"> | number
    success?: BoolFilter<"QueryLog"> | boolean
    errorMessage?: StringNullableFilter<"QueryLog"> | string | null
    createdAt?: DateTimeFilter<"QueryLog"> | Date | string
  }

  export type QueryLogOrderByWithRelationInput = {
    id?: SortOrder
    queryJson?: SortOrder
    executionTime?: SortOrder
    rowCount?: SortOrder
    success?: SortOrder
    errorMessage?: SortOrderInput | SortOrder
    createdAt?: SortOrder
  }

  export type QueryLogWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: QueryLogWhereInput | QueryLogWhereInput[]
    OR?: QueryLogWhereInput[]
    NOT?: QueryLogWhereInput | QueryLogWhereInput[]
    queryJson?: JsonFilter<"QueryLog">
    executionTime?: IntFilter<"QueryLog"> | number
    rowCount?: IntFilter<"QueryLog"> | number
    success?: BoolFilter<"QueryLog"> | boolean
    errorMessage?: StringNullableFilter<"QueryLog"> | string | null
    createdAt?: DateTimeFilter<"QueryLog"> | Date | string
  }, "id">

  export type QueryLogOrderByWithAggregationInput = {
    id?: SortOrder
    queryJson?: SortOrder
    executionTime?: SortOrder
    rowCount?: SortOrder
    success?: SortOrder
    errorMessage?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: QueryLogCountOrderByAggregateInput
    _avg?: QueryLogAvgOrderByAggregateInput
    _max?: QueryLogMaxOrderByAggregateInput
    _min?: QueryLogMinOrderByAggregateInput
    _sum?: QueryLogSumOrderByAggregateInput
  }

  export type QueryLogScalarWhereWithAggregatesInput = {
    AND?: QueryLogScalarWhereWithAggregatesInput | QueryLogScalarWhereWithAggregatesInput[]
    OR?: QueryLogScalarWhereWithAggregatesInput[]
    NOT?: QueryLogScalarWhereWithAggregatesInput | QueryLogScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"QueryLog"> | string
    queryJson?: JsonWithAggregatesFilter<"QueryLog">
    executionTime?: IntWithAggregatesFilter<"QueryLog"> | number
    rowCount?: IntWithAggregatesFilter<"QueryLog"> | number
    success?: BoolWithAggregatesFilter<"QueryLog"> | boolean
    errorMessage?: StringNullableWithAggregatesFilter<"QueryLog"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"QueryLog"> | Date | string
  }

  export type ExportWhereInput = {
    AND?: ExportWhereInput | ExportWhereInput[]
    OR?: ExportWhereInput[]
    NOT?: ExportWhereInput | ExportWhereInput[]
    id?: StringFilter<"Export"> | string
    format?: EnumExportFormatFilter<"Export"> | $Enums.ExportFormat
    rowCount?: IntFilter<"Export"> | number
    fileSize?: IntFilter<"Export"> | number
    downloadUrl?: StringNullableFilter<"Export"> | string | null
    expiresAt?: DateTimeFilter<"Export"> | Date | string
    createdAt?: DateTimeFilter<"Export"> | Date | string
  }

  export type ExportOrderByWithRelationInput = {
    id?: SortOrder
    format?: SortOrder
    rowCount?: SortOrder
    fileSize?: SortOrder
    downloadUrl?: SortOrderInput | SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type ExportWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ExportWhereInput | ExportWhereInput[]
    OR?: ExportWhereInput[]
    NOT?: ExportWhereInput | ExportWhereInput[]
    format?: EnumExportFormatFilter<"Export"> | $Enums.ExportFormat
    rowCount?: IntFilter<"Export"> | number
    fileSize?: IntFilter<"Export"> | number
    downloadUrl?: StringNullableFilter<"Export"> | string | null
    expiresAt?: DateTimeFilter<"Export"> | Date | string
    createdAt?: DateTimeFilter<"Export"> | Date | string
  }, "id">

  export type ExportOrderByWithAggregationInput = {
    id?: SortOrder
    format?: SortOrder
    rowCount?: SortOrder
    fileSize?: SortOrder
    downloadUrl?: SortOrderInput | SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    _count?: ExportCountOrderByAggregateInput
    _avg?: ExportAvgOrderByAggregateInput
    _max?: ExportMaxOrderByAggregateInput
    _min?: ExportMinOrderByAggregateInput
    _sum?: ExportSumOrderByAggregateInput
  }

  export type ExportScalarWhereWithAggregatesInput = {
    AND?: ExportScalarWhereWithAggregatesInput | ExportScalarWhereWithAggregatesInput[]
    OR?: ExportScalarWhereWithAggregatesInput[]
    NOT?: ExportScalarWhereWithAggregatesInput | ExportScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Export"> | string
    format?: EnumExportFormatWithAggregatesFilter<"Export"> | $Enums.ExportFormat
    rowCount?: IntWithAggregatesFilter<"Export"> | number
    fileSize?: IntWithAggregatesFilter<"Export"> | number
    downloadUrl?: StringNullableWithAggregatesFilter<"Export"> | string | null
    expiresAt?: DateTimeWithAggregatesFilter<"Export"> | Date | string
    createdAt?: DateTimeWithAggregatesFilter<"Export"> | Date | string
  }

  export type QBTableWhereInput = {
    AND?: QBTableWhereInput | QBTableWhereInput[]
    OR?: QBTableWhereInput[]
    NOT?: QBTableWhereInput | QBTableWhereInput[]
    id?: StringFilter<"QBTable"> | string
    name?: StringFilter<"QBTable"> | string
    displayName?: StringFilter<"QBTable"> | string
    description?: StringNullableFilter<"QBTable"> | string | null
    isActive?: BoolFilter<"QBTable"> | boolean
    createdAt?: DateTimeFilter<"QBTable"> | Date | string
    updatedAt?: DateTimeFilter<"QBTable"> | Date | string
    columns?: QBColumnListRelationFilter
    relationships?: QBRelationshipListRelationFilter
    targetRelationships?: QBRelationshipListRelationFilter
  }

  export type QBTableOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    description?: SortOrderInput | SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    columns?: QBColumnOrderByRelationAggregateInput
    relationships?: QBRelationshipOrderByRelationAggregateInput
    targetRelationships?: QBRelationshipOrderByRelationAggregateInput
  }

  export type QBTableWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    name?: string
    AND?: QBTableWhereInput | QBTableWhereInput[]
    OR?: QBTableWhereInput[]
    NOT?: QBTableWhereInput | QBTableWhereInput[]
    displayName?: StringFilter<"QBTable"> | string
    description?: StringNullableFilter<"QBTable"> | string | null
    isActive?: BoolFilter<"QBTable"> | boolean
    createdAt?: DateTimeFilter<"QBTable"> | Date | string
    updatedAt?: DateTimeFilter<"QBTable"> | Date | string
    columns?: QBColumnListRelationFilter
    relationships?: QBRelationshipListRelationFilter
    targetRelationships?: QBRelationshipListRelationFilter
  }, "id" | "name">

  export type QBTableOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    description?: SortOrderInput | SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: QBTableCountOrderByAggregateInput
    _max?: QBTableMaxOrderByAggregateInput
    _min?: QBTableMinOrderByAggregateInput
  }

  export type QBTableScalarWhereWithAggregatesInput = {
    AND?: QBTableScalarWhereWithAggregatesInput | QBTableScalarWhereWithAggregatesInput[]
    OR?: QBTableScalarWhereWithAggregatesInput[]
    NOT?: QBTableScalarWhereWithAggregatesInput | QBTableScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"QBTable"> | string
    name?: StringWithAggregatesFilter<"QBTable"> | string
    displayName?: StringWithAggregatesFilter<"QBTable"> | string
    description?: StringNullableWithAggregatesFilter<"QBTable"> | string | null
    isActive?: BoolWithAggregatesFilter<"QBTable"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"QBTable"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"QBTable"> | Date | string
  }

  export type QBColumnWhereInput = {
    AND?: QBColumnWhereInput | QBColumnWhereInput[]
    OR?: QBColumnWhereInput[]
    NOT?: QBColumnWhereInput | QBColumnWhereInput[]
    id?: StringFilter<"QBColumn"> | string
    tableId?: StringFilter<"QBColumn"> | string
    name?: StringFilter<"QBColumn"> | string
    displayName?: StringFilter<"QBColumn"> | string
    dataType?: StringFilter<"QBColumn"> | string
    isNullable?: BoolFilter<"QBColumn"> | boolean
    isPrimaryKey?: BoolFilter<"QBColumn"> | boolean
    isForeignKey?: BoolFilter<"QBColumn"> | boolean
    description?: StringNullableFilter<"QBColumn"> | string | null
    createdAt?: DateTimeFilter<"QBColumn"> | Date | string
    table?: XOR<QBTableRelationFilter, QBTableWhereInput>
  }

  export type QBColumnOrderByWithRelationInput = {
    id?: SortOrder
    tableId?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    dataType?: SortOrder
    isNullable?: SortOrder
    isPrimaryKey?: SortOrder
    isForeignKey?: SortOrder
    description?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    table?: QBTableOrderByWithRelationInput
  }

  export type QBColumnWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    tableId_name?: QBColumnTableIdNameCompoundUniqueInput
    AND?: QBColumnWhereInput | QBColumnWhereInput[]
    OR?: QBColumnWhereInput[]
    NOT?: QBColumnWhereInput | QBColumnWhereInput[]
    tableId?: StringFilter<"QBColumn"> | string
    name?: StringFilter<"QBColumn"> | string
    displayName?: StringFilter<"QBColumn"> | string
    dataType?: StringFilter<"QBColumn"> | string
    isNullable?: BoolFilter<"QBColumn"> | boolean
    isPrimaryKey?: BoolFilter<"QBColumn"> | boolean
    isForeignKey?: BoolFilter<"QBColumn"> | boolean
    description?: StringNullableFilter<"QBColumn"> | string | null
    createdAt?: DateTimeFilter<"QBColumn"> | Date | string
    table?: XOR<QBTableRelationFilter, QBTableWhereInput>
  }, "id" | "tableId_name">

  export type QBColumnOrderByWithAggregationInput = {
    id?: SortOrder
    tableId?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    dataType?: SortOrder
    isNullable?: SortOrder
    isPrimaryKey?: SortOrder
    isForeignKey?: SortOrder
    description?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: QBColumnCountOrderByAggregateInput
    _max?: QBColumnMaxOrderByAggregateInput
    _min?: QBColumnMinOrderByAggregateInput
  }

  export type QBColumnScalarWhereWithAggregatesInput = {
    AND?: QBColumnScalarWhereWithAggregatesInput | QBColumnScalarWhereWithAggregatesInput[]
    OR?: QBColumnScalarWhereWithAggregatesInput[]
    NOT?: QBColumnScalarWhereWithAggregatesInput | QBColumnScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"QBColumn"> | string
    tableId?: StringWithAggregatesFilter<"QBColumn"> | string
    name?: StringWithAggregatesFilter<"QBColumn"> | string
    displayName?: StringWithAggregatesFilter<"QBColumn"> | string
    dataType?: StringWithAggregatesFilter<"QBColumn"> | string
    isNullable?: BoolWithAggregatesFilter<"QBColumn"> | boolean
    isPrimaryKey?: BoolWithAggregatesFilter<"QBColumn"> | boolean
    isForeignKey?: BoolWithAggregatesFilter<"QBColumn"> | boolean
    description?: StringNullableWithAggregatesFilter<"QBColumn"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"QBColumn"> | Date | string
  }

  export type QBRelationshipWhereInput = {
    AND?: QBRelationshipWhereInput | QBRelationshipWhereInput[]
    OR?: QBRelationshipWhereInput[]
    NOT?: QBRelationshipWhereInput | QBRelationshipWhereInput[]
    id?: StringFilter<"QBRelationship"> | string
    fromTableId?: StringFilter<"QBRelationship"> | string
    toTableId?: StringFilter<"QBRelationship"> | string
    fromColumn?: StringFilter<"QBRelationship"> | string
    toColumn?: StringFilter<"QBRelationship"> | string
    relationshipType?: EnumRelationshipTypeFilter<"QBRelationship"> | $Enums.RelationshipType
    createdAt?: DateTimeFilter<"QBRelationship"> | Date | string
    fromTable?: XOR<QBTableRelationFilter, QBTableWhereInput>
    toTable?: XOR<QBTableRelationFilter, QBTableWhereInput>
  }

  export type QBRelationshipOrderByWithRelationInput = {
    id?: SortOrder
    fromTableId?: SortOrder
    toTableId?: SortOrder
    fromColumn?: SortOrder
    toColumn?: SortOrder
    relationshipType?: SortOrder
    createdAt?: SortOrder
    fromTable?: QBTableOrderByWithRelationInput
    toTable?: QBTableOrderByWithRelationInput
  }

  export type QBRelationshipWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    fromTableId_toTableId_fromColumn_toColumn?: QBRelationshipFromTableIdToTableIdFromColumnToColumnCompoundUniqueInput
    AND?: QBRelationshipWhereInput | QBRelationshipWhereInput[]
    OR?: QBRelationshipWhereInput[]
    NOT?: QBRelationshipWhereInput | QBRelationshipWhereInput[]
    fromTableId?: StringFilter<"QBRelationship"> | string
    toTableId?: StringFilter<"QBRelationship"> | string
    fromColumn?: StringFilter<"QBRelationship"> | string
    toColumn?: StringFilter<"QBRelationship"> | string
    relationshipType?: EnumRelationshipTypeFilter<"QBRelationship"> | $Enums.RelationshipType
    createdAt?: DateTimeFilter<"QBRelationship"> | Date | string
    fromTable?: XOR<QBTableRelationFilter, QBTableWhereInput>
    toTable?: XOR<QBTableRelationFilter, QBTableWhereInput>
  }, "id" | "fromTableId_toTableId_fromColumn_toColumn">

  export type QBRelationshipOrderByWithAggregationInput = {
    id?: SortOrder
    fromTableId?: SortOrder
    toTableId?: SortOrder
    fromColumn?: SortOrder
    toColumn?: SortOrder
    relationshipType?: SortOrder
    createdAt?: SortOrder
    _count?: QBRelationshipCountOrderByAggregateInput
    _max?: QBRelationshipMaxOrderByAggregateInput
    _min?: QBRelationshipMinOrderByAggregateInput
  }

  export type QBRelationshipScalarWhereWithAggregatesInput = {
    AND?: QBRelationshipScalarWhereWithAggregatesInput | QBRelationshipScalarWhereWithAggregatesInput[]
    OR?: QBRelationshipScalarWhereWithAggregatesInput[]
    NOT?: QBRelationshipScalarWhereWithAggregatesInput | QBRelationshipScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"QBRelationship"> | string
    fromTableId?: StringWithAggregatesFilter<"QBRelationship"> | string
    toTableId?: StringWithAggregatesFilter<"QBRelationship"> | string
    fromColumn?: StringWithAggregatesFilter<"QBRelationship"> | string
    toColumn?: StringWithAggregatesFilter<"QBRelationship"> | string
    relationshipType?: EnumRelationshipTypeWithAggregatesFilter<"QBRelationship"> | $Enums.RelationshipType
    createdAt?: DateTimeWithAggregatesFilter<"QBRelationship"> | Date | string
  }

  export type UserCreateInput = {
    id?: string
    email: string
    password: string
    firstName: string
    lastName: string
    createdAt?: Date | string
    updatedAt?: Date | string
    role: RoleCreateNestedOneWithoutUsersInput
  }

  export type UserUncheckedCreateInput = {
    id?: string
    email: string
    password: string
    firstName: string
    lastName: string
    roleId: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    firstName?: StringFieldUpdateOperationsInput | string
    lastName?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    role?: RoleUpdateOneRequiredWithoutUsersNestedInput
  }

  export type UserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    firstName?: StringFieldUpdateOperationsInput | string
    lastName?: StringFieldUpdateOperationsInput | string
    roleId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserCreateManyInput = {
    id?: string
    email: string
    password: string
    firstName: string
    lastName: string
    roleId: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    firstName?: StringFieldUpdateOperationsInput | string
    lastName?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    firstName?: StringFieldUpdateOperationsInput | string
    lastName?: StringFieldUpdateOperationsInput | string
    roleId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RoleCreateInput = {
    id?: string
    name: string
    description?: string | null
    createdAt?: Date | string
    users?: UserCreateNestedManyWithoutRoleInput
    permissions?: PermissionCreateNestedManyWithoutRoleInput
  }

  export type RoleUncheckedCreateInput = {
    id?: string
    name: string
    description?: string | null
    createdAt?: Date | string
    users?: UserUncheckedCreateNestedManyWithoutRoleInput
    permissions?: PermissionUncheckedCreateNestedManyWithoutRoleInput
  }

  export type RoleUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    users?: UserUpdateManyWithoutRoleNestedInput
    permissions?: PermissionUpdateManyWithoutRoleNestedInput
  }

  export type RoleUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    users?: UserUncheckedUpdateManyWithoutRoleNestedInput
    permissions?: PermissionUncheckedUpdateManyWithoutRoleNestedInput
  }

  export type RoleCreateManyInput = {
    id?: string
    name: string
    description?: string | null
    createdAt?: Date | string
  }

  export type RoleUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RoleUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PermissionCreateInput = {
    id?: string
    tableName: string
    columnName?: string | null
    action: $Enums.PermissionAction
    createdAt?: Date | string
    role: RoleCreateNestedOneWithoutPermissionsInput
  }

  export type PermissionUncheckedCreateInput = {
    id?: string
    roleId: string
    tableName: string
    columnName?: string | null
    action: $Enums.PermissionAction
    createdAt?: Date | string
  }

  export type PermissionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    tableName?: StringFieldUpdateOperationsInput | string
    columnName?: NullableStringFieldUpdateOperationsInput | string | null
    action?: EnumPermissionActionFieldUpdateOperationsInput | $Enums.PermissionAction
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    role?: RoleUpdateOneRequiredWithoutPermissionsNestedInput
  }

  export type PermissionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    roleId?: StringFieldUpdateOperationsInput | string
    tableName?: StringFieldUpdateOperationsInput | string
    columnName?: NullableStringFieldUpdateOperationsInput | string | null
    action?: EnumPermissionActionFieldUpdateOperationsInput | $Enums.PermissionAction
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PermissionCreateManyInput = {
    id?: string
    roleId: string
    tableName: string
    columnName?: string | null
    action: $Enums.PermissionAction
    createdAt?: Date | string
  }

  export type PermissionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    tableName?: StringFieldUpdateOperationsInput | string
    columnName?: NullableStringFieldUpdateOperationsInput | string | null
    action?: EnumPermissionActionFieldUpdateOperationsInput | $Enums.PermissionAction
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PermissionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    roleId?: StringFieldUpdateOperationsInput | string
    tableName?: StringFieldUpdateOperationsInput | string
    columnName?: NullableStringFieldUpdateOperationsInput | string | null
    action?: EnumPermissionActionFieldUpdateOperationsInput | $Enums.PermissionAction
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SavedQueryCreateInput = {
    id?: string
    name: string
    description?: string | null
    queryJson: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SavedQueryUncheckedCreateInput = {
    id?: string
    name: string
    description?: string | null
    queryJson: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SavedQueryUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    queryJson?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SavedQueryUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    queryJson?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SavedQueryCreateManyInput = {
    id?: string
    name: string
    description?: string | null
    queryJson: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SavedQueryUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    queryJson?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SavedQueryUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    queryJson?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QueryLogCreateInput = {
    id?: string
    queryJson: JsonNullValueInput | InputJsonValue
    executionTime: number
    rowCount: number
    success: boolean
    errorMessage?: string | null
    createdAt?: Date | string
  }

  export type QueryLogUncheckedCreateInput = {
    id?: string
    queryJson: JsonNullValueInput | InputJsonValue
    executionTime: number
    rowCount: number
    success: boolean
    errorMessage?: string | null
    createdAt?: Date | string
  }

  export type QueryLogUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    queryJson?: JsonNullValueInput | InputJsonValue
    executionTime?: IntFieldUpdateOperationsInput | number
    rowCount?: IntFieldUpdateOperationsInput | number
    success?: BoolFieldUpdateOperationsInput | boolean
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QueryLogUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    queryJson?: JsonNullValueInput | InputJsonValue
    executionTime?: IntFieldUpdateOperationsInput | number
    rowCount?: IntFieldUpdateOperationsInput | number
    success?: BoolFieldUpdateOperationsInput | boolean
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QueryLogCreateManyInput = {
    id?: string
    queryJson: JsonNullValueInput | InputJsonValue
    executionTime: number
    rowCount: number
    success: boolean
    errorMessage?: string | null
    createdAt?: Date | string
  }

  export type QueryLogUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    queryJson?: JsonNullValueInput | InputJsonValue
    executionTime?: IntFieldUpdateOperationsInput | number
    rowCount?: IntFieldUpdateOperationsInput | number
    success?: BoolFieldUpdateOperationsInput | boolean
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QueryLogUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    queryJson?: JsonNullValueInput | InputJsonValue
    executionTime?: IntFieldUpdateOperationsInput | number
    rowCount?: IntFieldUpdateOperationsInput | number
    success?: BoolFieldUpdateOperationsInput | boolean
    errorMessage?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExportCreateInput = {
    id?: string
    format: $Enums.ExportFormat
    rowCount: number
    fileSize: number
    downloadUrl?: string | null
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ExportUncheckedCreateInput = {
    id?: string
    format: $Enums.ExportFormat
    rowCount: number
    fileSize: number
    downloadUrl?: string | null
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ExportUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    format?: EnumExportFormatFieldUpdateOperationsInput | $Enums.ExportFormat
    rowCount?: IntFieldUpdateOperationsInput | number
    fileSize?: IntFieldUpdateOperationsInput | number
    downloadUrl?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExportUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    format?: EnumExportFormatFieldUpdateOperationsInput | $Enums.ExportFormat
    rowCount?: IntFieldUpdateOperationsInput | number
    fileSize?: IntFieldUpdateOperationsInput | number
    downloadUrl?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExportCreateManyInput = {
    id?: string
    format: $Enums.ExportFormat
    rowCount: number
    fileSize: number
    downloadUrl?: string | null
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ExportUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    format?: EnumExportFormatFieldUpdateOperationsInput | $Enums.ExportFormat
    rowCount?: IntFieldUpdateOperationsInput | number
    fileSize?: IntFieldUpdateOperationsInput | number
    downloadUrl?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExportUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    format?: EnumExportFormatFieldUpdateOperationsInput | $Enums.ExportFormat
    rowCount?: IntFieldUpdateOperationsInput | number
    fileSize?: IntFieldUpdateOperationsInput | number
    downloadUrl?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBTableCreateInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    columns?: QBColumnCreateNestedManyWithoutTableInput
    relationships?: QBRelationshipCreateNestedManyWithoutFromTableInput
    targetRelationships?: QBRelationshipCreateNestedManyWithoutToTableInput
  }

  export type QBTableUncheckedCreateInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    columns?: QBColumnUncheckedCreateNestedManyWithoutTableInput
    relationships?: QBRelationshipUncheckedCreateNestedManyWithoutFromTableInput
    targetRelationships?: QBRelationshipUncheckedCreateNestedManyWithoutToTableInput
  }

  export type QBTableUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    columns?: QBColumnUpdateManyWithoutTableNestedInput
    relationships?: QBRelationshipUpdateManyWithoutFromTableNestedInput
    targetRelationships?: QBRelationshipUpdateManyWithoutToTableNestedInput
  }

  export type QBTableUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    columns?: QBColumnUncheckedUpdateManyWithoutTableNestedInput
    relationships?: QBRelationshipUncheckedUpdateManyWithoutFromTableNestedInput
    targetRelationships?: QBRelationshipUncheckedUpdateManyWithoutToTableNestedInput
  }

  export type QBTableCreateManyInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type QBTableUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBTableUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBColumnCreateInput = {
    id?: string
    name: string
    displayName: string
    dataType: string
    isNullable: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: string | null
    createdAt?: Date | string
    table: QBTableCreateNestedOneWithoutColumnsInput
  }

  export type QBColumnUncheckedCreateInput = {
    id?: string
    tableId: string
    name: string
    displayName: string
    dataType: string
    isNullable: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: string | null
    createdAt?: Date | string
  }

  export type QBColumnUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    dataType?: StringFieldUpdateOperationsInput | string
    isNullable?: BoolFieldUpdateOperationsInput | boolean
    isPrimaryKey?: BoolFieldUpdateOperationsInput | boolean
    isForeignKey?: BoolFieldUpdateOperationsInput | boolean
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    table?: QBTableUpdateOneRequiredWithoutColumnsNestedInput
  }

  export type QBColumnUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    tableId?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    dataType?: StringFieldUpdateOperationsInput | string
    isNullable?: BoolFieldUpdateOperationsInput | boolean
    isPrimaryKey?: BoolFieldUpdateOperationsInput | boolean
    isForeignKey?: BoolFieldUpdateOperationsInput | boolean
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBColumnCreateManyInput = {
    id?: string
    tableId: string
    name: string
    displayName: string
    dataType: string
    isNullable: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: string | null
    createdAt?: Date | string
  }

  export type QBColumnUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    dataType?: StringFieldUpdateOperationsInput | string
    isNullable?: BoolFieldUpdateOperationsInput | boolean
    isPrimaryKey?: BoolFieldUpdateOperationsInput | boolean
    isForeignKey?: BoolFieldUpdateOperationsInput | boolean
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBColumnUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    tableId?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    dataType?: StringFieldUpdateOperationsInput | string
    isNullable?: BoolFieldUpdateOperationsInput | boolean
    isPrimaryKey?: BoolFieldUpdateOperationsInput | boolean
    isForeignKey?: BoolFieldUpdateOperationsInput | boolean
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBRelationshipCreateInput = {
    id?: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
    fromTable: QBTableCreateNestedOneWithoutRelationshipsInput
    toTable: QBTableCreateNestedOneWithoutTargetRelationshipsInput
  }

  export type QBRelationshipUncheckedCreateInput = {
    id?: string
    fromTableId: string
    toTableId: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
  }

  export type QBRelationshipUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    fromTable?: QBTableUpdateOneRequiredWithoutRelationshipsNestedInput
    toTable?: QBTableUpdateOneRequiredWithoutTargetRelationshipsNestedInput
  }

  export type QBRelationshipUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromTableId?: StringFieldUpdateOperationsInput | string
    toTableId?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBRelationshipCreateManyInput = {
    id?: string
    fromTableId: string
    toTableId: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
  }

  export type QBRelationshipUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBRelationshipUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromTableId?: StringFieldUpdateOperationsInput | string
    toTableId?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type RoleRelationFilter = {
    is?: RoleWhereInput
    isNot?: RoleWhereInput
  }

  export type UserCountOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    roleId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserMaxOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    roleId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserMinOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    firstName?: SortOrder
    lastName?: SortOrder
    roleId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type UserListRelationFilter = {
    every?: UserWhereInput
    some?: UserWhereInput
    none?: UserWhereInput
  }

  export type PermissionListRelationFilter = {
    every?: PermissionWhereInput
    some?: PermissionWhereInput
    none?: PermissionWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type UserOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type PermissionOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type RoleCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
  }

  export type RoleMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
  }

  export type RoleMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type EnumPermissionActionFilter<$PrismaModel = never> = {
    equals?: $Enums.PermissionAction | EnumPermissionActionFieldRefInput<$PrismaModel>
    in?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    notIn?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    not?: NestedEnumPermissionActionFilter<$PrismaModel> | $Enums.PermissionAction
  }

  export type PermissionRoleIdTableNameColumnNameActionCompoundUniqueInput = {
    roleId: string
    tableName: string
    columnName: string
    action: $Enums.PermissionAction
  }

  export type PermissionCountOrderByAggregateInput = {
    id?: SortOrder
    roleId?: SortOrder
    tableName?: SortOrder
    columnName?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type PermissionMaxOrderByAggregateInput = {
    id?: SortOrder
    roleId?: SortOrder
    tableName?: SortOrder
    columnName?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type PermissionMinOrderByAggregateInput = {
    id?: SortOrder
    roleId?: SortOrder
    tableName?: SortOrder
    columnName?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type EnumPermissionActionWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PermissionAction | EnumPermissionActionFieldRefInput<$PrismaModel>
    in?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    notIn?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    not?: NestedEnumPermissionActionWithAggregatesFilter<$PrismaModel> | $Enums.PermissionAction
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumPermissionActionFilter<$PrismaModel>
    _max?: NestedEnumPermissionActionFilter<$PrismaModel>
  }
  export type JsonFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonFilterBase<$PrismaModel>>, 'path'>>

  export type JsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type SavedQueryCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrder
    queryJson?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SavedQueryMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SavedQueryMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }
  export type JsonWithAggregatesFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedJsonFilter<$PrismaModel>
    _max?: NestedJsonFilter<$PrismaModel>
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type QueryLogCountOrderByAggregateInput = {
    id?: SortOrder
    queryJson?: SortOrder
    executionTime?: SortOrder
    rowCount?: SortOrder
    success?: SortOrder
    errorMessage?: SortOrder
    createdAt?: SortOrder
  }

  export type QueryLogAvgOrderByAggregateInput = {
    executionTime?: SortOrder
    rowCount?: SortOrder
  }

  export type QueryLogMaxOrderByAggregateInput = {
    id?: SortOrder
    executionTime?: SortOrder
    rowCount?: SortOrder
    success?: SortOrder
    errorMessage?: SortOrder
    createdAt?: SortOrder
  }

  export type QueryLogMinOrderByAggregateInput = {
    id?: SortOrder
    executionTime?: SortOrder
    rowCount?: SortOrder
    success?: SortOrder
    errorMessage?: SortOrder
    createdAt?: SortOrder
  }

  export type QueryLogSumOrderByAggregateInput = {
    executionTime?: SortOrder
    rowCount?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type EnumExportFormatFilter<$PrismaModel = never> = {
    equals?: $Enums.ExportFormat | EnumExportFormatFieldRefInput<$PrismaModel>
    in?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    notIn?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    not?: NestedEnumExportFormatFilter<$PrismaModel> | $Enums.ExportFormat
  }

  export type ExportCountOrderByAggregateInput = {
    id?: SortOrder
    format?: SortOrder
    rowCount?: SortOrder
    fileSize?: SortOrder
    downloadUrl?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type ExportAvgOrderByAggregateInput = {
    rowCount?: SortOrder
    fileSize?: SortOrder
  }

  export type ExportMaxOrderByAggregateInput = {
    id?: SortOrder
    format?: SortOrder
    rowCount?: SortOrder
    fileSize?: SortOrder
    downloadUrl?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type ExportMinOrderByAggregateInput = {
    id?: SortOrder
    format?: SortOrder
    rowCount?: SortOrder
    fileSize?: SortOrder
    downloadUrl?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type ExportSumOrderByAggregateInput = {
    rowCount?: SortOrder
    fileSize?: SortOrder
  }

  export type EnumExportFormatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ExportFormat | EnumExportFormatFieldRefInput<$PrismaModel>
    in?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    notIn?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    not?: NestedEnumExportFormatWithAggregatesFilter<$PrismaModel> | $Enums.ExportFormat
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumExportFormatFilter<$PrismaModel>
    _max?: NestedEnumExportFormatFilter<$PrismaModel>
  }

  export type QBColumnListRelationFilter = {
    every?: QBColumnWhereInput
    some?: QBColumnWhereInput
    none?: QBColumnWhereInput
  }

  export type QBRelationshipListRelationFilter = {
    every?: QBRelationshipWhereInput
    some?: QBRelationshipWhereInput
    none?: QBRelationshipWhereInput
  }

  export type QBColumnOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type QBRelationshipOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type QBTableCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type QBTableMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type QBTableMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type QBTableRelationFilter = {
    is?: QBTableWhereInput
    isNot?: QBTableWhereInput
  }

  export type QBColumnTableIdNameCompoundUniqueInput = {
    tableId: string
    name: string
  }

  export type QBColumnCountOrderByAggregateInput = {
    id?: SortOrder
    tableId?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    dataType?: SortOrder
    isNullable?: SortOrder
    isPrimaryKey?: SortOrder
    isForeignKey?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
  }

  export type QBColumnMaxOrderByAggregateInput = {
    id?: SortOrder
    tableId?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    dataType?: SortOrder
    isNullable?: SortOrder
    isPrimaryKey?: SortOrder
    isForeignKey?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
  }

  export type QBColumnMinOrderByAggregateInput = {
    id?: SortOrder
    tableId?: SortOrder
    name?: SortOrder
    displayName?: SortOrder
    dataType?: SortOrder
    isNullable?: SortOrder
    isPrimaryKey?: SortOrder
    isForeignKey?: SortOrder
    description?: SortOrder
    createdAt?: SortOrder
  }

  export type EnumRelationshipTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.RelationshipType | EnumRelationshipTypeFieldRefInput<$PrismaModel>
    in?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumRelationshipTypeFilter<$PrismaModel> | $Enums.RelationshipType
  }

  export type QBRelationshipFromTableIdToTableIdFromColumnToColumnCompoundUniqueInput = {
    fromTableId: string
    toTableId: string
    fromColumn: string
    toColumn: string
  }

  export type QBRelationshipCountOrderByAggregateInput = {
    id?: SortOrder
    fromTableId?: SortOrder
    toTableId?: SortOrder
    fromColumn?: SortOrder
    toColumn?: SortOrder
    relationshipType?: SortOrder
    createdAt?: SortOrder
  }

  export type QBRelationshipMaxOrderByAggregateInput = {
    id?: SortOrder
    fromTableId?: SortOrder
    toTableId?: SortOrder
    fromColumn?: SortOrder
    toColumn?: SortOrder
    relationshipType?: SortOrder
    createdAt?: SortOrder
  }

  export type QBRelationshipMinOrderByAggregateInput = {
    id?: SortOrder
    fromTableId?: SortOrder
    toTableId?: SortOrder
    fromColumn?: SortOrder
    toColumn?: SortOrder
    relationshipType?: SortOrder
    createdAt?: SortOrder
  }

  export type EnumRelationshipTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.RelationshipType | EnumRelationshipTypeFieldRefInput<$PrismaModel>
    in?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumRelationshipTypeWithAggregatesFilter<$PrismaModel> | $Enums.RelationshipType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRelationshipTypeFilter<$PrismaModel>
    _max?: NestedEnumRelationshipTypeFilter<$PrismaModel>
  }

  export type RoleCreateNestedOneWithoutUsersInput = {
    create?: XOR<RoleCreateWithoutUsersInput, RoleUncheckedCreateWithoutUsersInput>
    connectOrCreate?: RoleCreateOrConnectWithoutUsersInput
    connect?: RoleWhereUniqueInput
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type RoleUpdateOneRequiredWithoutUsersNestedInput = {
    create?: XOR<RoleCreateWithoutUsersInput, RoleUncheckedCreateWithoutUsersInput>
    connectOrCreate?: RoleCreateOrConnectWithoutUsersInput
    upsert?: RoleUpsertWithoutUsersInput
    connect?: RoleWhereUniqueInput
    update?: XOR<XOR<RoleUpdateToOneWithWhereWithoutUsersInput, RoleUpdateWithoutUsersInput>, RoleUncheckedUpdateWithoutUsersInput>
  }

  export type UserCreateNestedManyWithoutRoleInput = {
    create?: XOR<UserCreateWithoutRoleInput, UserUncheckedCreateWithoutRoleInput> | UserCreateWithoutRoleInput[] | UserUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: UserCreateOrConnectWithoutRoleInput | UserCreateOrConnectWithoutRoleInput[]
    createMany?: UserCreateManyRoleInputEnvelope
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
  }

  export type PermissionCreateNestedManyWithoutRoleInput = {
    create?: XOR<PermissionCreateWithoutRoleInput, PermissionUncheckedCreateWithoutRoleInput> | PermissionCreateWithoutRoleInput[] | PermissionUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: PermissionCreateOrConnectWithoutRoleInput | PermissionCreateOrConnectWithoutRoleInput[]
    createMany?: PermissionCreateManyRoleInputEnvelope
    connect?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
  }

  export type UserUncheckedCreateNestedManyWithoutRoleInput = {
    create?: XOR<UserCreateWithoutRoleInput, UserUncheckedCreateWithoutRoleInput> | UserCreateWithoutRoleInput[] | UserUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: UserCreateOrConnectWithoutRoleInput | UserCreateOrConnectWithoutRoleInput[]
    createMany?: UserCreateManyRoleInputEnvelope
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
  }

  export type PermissionUncheckedCreateNestedManyWithoutRoleInput = {
    create?: XOR<PermissionCreateWithoutRoleInput, PermissionUncheckedCreateWithoutRoleInput> | PermissionCreateWithoutRoleInput[] | PermissionUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: PermissionCreateOrConnectWithoutRoleInput | PermissionCreateOrConnectWithoutRoleInput[]
    createMany?: PermissionCreateManyRoleInputEnvelope
    connect?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type UserUpdateManyWithoutRoleNestedInput = {
    create?: XOR<UserCreateWithoutRoleInput, UserUncheckedCreateWithoutRoleInput> | UserCreateWithoutRoleInput[] | UserUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: UserCreateOrConnectWithoutRoleInput | UserCreateOrConnectWithoutRoleInput[]
    upsert?: UserUpsertWithWhereUniqueWithoutRoleInput | UserUpsertWithWhereUniqueWithoutRoleInput[]
    createMany?: UserCreateManyRoleInputEnvelope
    set?: UserWhereUniqueInput | UserWhereUniqueInput[]
    disconnect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    delete?: UserWhereUniqueInput | UserWhereUniqueInput[]
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    update?: UserUpdateWithWhereUniqueWithoutRoleInput | UserUpdateWithWhereUniqueWithoutRoleInput[]
    updateMany?: UserUpdateManyWithWhereWithoutRoleInput | UserUpdateManyWithWhereWithoutRoleInput[]
    deleteMany?: UserScalarWhereInput | UserScalarWhereInput[]
  }

  export type PermissionUpdateManyWithoutRoleNestedInput = {
    create?: XOR<PermissionCreateWithoutRoleInput, PermissionUncheckedCreateWithoutRoleInput> | PermissionCreateWithoutRoleInput[] | PermissionUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: PermissionCreateOrConnectWithoutRoleInput | PermissionCreateOrConnectWithoutRoleInput[]
    upsert?: PermissionUpsertWithWhereUniqueWithoutRoleInput | PermissionUpsertWithWhereUniqueWithoutRoleInput[]
    createMany?: PermissionCreateManyRoleInputEnvelope
    set?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    disconnect?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    delete?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    connect?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    update?: PermissionUpdateWithWhereUniqueWithoutRoleInput | PermissionUpdateWithWhereUniqueWithoutRoleInput[]
    updateMany?: PermissionUpdateManyWithWhereWithoutRoleInput | PermissionUpdateManyWithWhereWithoutRoleInput[]
    deleteMany?: PermissionScalarWhereInput | PermissionScalarWhereInput[]
  }

  export type UserUncheckedUpdateManyWithoutRoleNestedInput = {
    create?: XOR<UserCreateWithoutRoleInput, UserUncheckedCreateWithoutRoleInput> | UserCreateWithoutRoleInput[] | UserUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: UserCreateOrConnectWithoutRoleInput | UserCreateOrConnectWithoutRoleInput[]
    upsert?: UserUpsertWithWhereUniqueWithoutRoleInput | UserUpsertWithWhereUniqueWithoutRoleInput[]
    createMany?: UserCreateManyRoleInputEnvelope
    set?: UserWhereUniqueInput | UserWhereUniqueInput[]
    disconnect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    delete?: UserWhereUniqueInput | UserWhereUniqueInput[]
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    update?: UserUpdateWithWhereUniqueWithoutRoleInput | UserUpdateWithWhereUniqueWithoutRoleInput[]
    updateMany?: UserUpdateManyWithWhereWithoutRoleInput | UserUpdateManyWithWhereWithoutRoleInput[]
    deleteMany?: UserScalarWhereInput | UserScalarWhereInput[]
  }

  export type PermissionUncheckedUpdateManyWithoutRoleNestedInput = {
    create?: XOR<PermissionCreateWithoutRoleInput, PermissionUncheckedCreateWithoutRoleInput> | PermissionCreateWithoutRoleInput[] | PermissionUncheckedCreateWithoutRoleInput[]
    connectOrCreate?: PermissionCreateOrConnectWithoutRoleInput | PermissionCreateOrConnectWithoutRoleInput[]
    upsert?: PermissionUpsertWithWhereUniqueWithoutRoleInput | PermissionUpsertWithWhereUniqueWithoutRoleInput[]
    createMany?: PermissionCreateManyRoleInputEnvelope
    set?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    disconnect?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    delete?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    connect?: PermissionWhereUniqueInput | PermissionWhereUniqueInput[]
    update?: PermissionUpdateWithWhereUniqueWithoutRoleInput | PermissionUpdateWithWhereUniqueWithoutRoleInput[]
    updateMany?: PermissionUpdateManyWithWhereWithoutRoleInput | PermissionUpdateManyWithWhereWithoutRoleInput[]
    deleteMany?: PermissionScalarWhereInput | PermissionScalarWhereInput[]
  }

  export type RoleCreateNestedOneWithoutPermissionsInput = {
    create?: XOR<RoleCreateWithoutPermissionsInput, RoleUncheckedCreateWithoutPermissionsInput>
    connectOrCreate?: RoleCreateOrConnectWithoutPermissionsInput
    connect?: RoleWhereUniqueInput
  }

  export type EnumPermissionActionFieldUpdateOperationsInput = {
    set?: $Enums.PermissionAction
  }

  export type RoleUpdateOneRequiredWithoutPermissionsNestedInput = {
    create?: XOR<RoleCreateWithoutPermissionsInput, RoleUncheckedCreateWithoutPermissionsInput>
    connectOrCreate?: RoleCreateOrConnectWithoutPermissionsInput
    upsert?: RoleUpsertWithoutPermissionsInput
    connect?: RoleWhereUniqueInput
    update?: XOR<XOR<RoleUpdateToOneWithWhereWithoutPermissionsInput, RoleUpdateWithoutPermissionsInput>, RoleUncheckedUpdateWithoutPermissionsInput>
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type EnumExportFormatFieldUpdateOperationsInput = {
    set?: $Enums.ExportFormat
  }

  export type QBColumnCreateNestedManyWithoutTableInput = {
    create?: XOR<QBColumnCreateWithoutTableInput, QBColumnUncheckedCreateWithoutTableInput> | QBColumnCreateWithoutTableInput[] | QBColumnUncheckedCreateWithoutTableInput[]
    connectOrCreate?: QBColumnCreateOrConnectWithoutTableInput | QBColumnCreateOrConnectWithoutTableInput[]
    createMany?: QBColumnCreateManyTableInputEnvelope
    connect?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
  }

  export type QBRelationshipCreateNestedManyWithoutFromTableInput = {
    create?: XOR<QBRelationshipCreateWithoutFromTableInput, QBRelationshipUncheckedCreateWithoutFromTableInput> | QBRelationshipCreateWithoutFromTableInput[] | QBRelationshipUncheckedCreateWithoutFromTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutFromTableInput | QBRelationshipCreateOrConnectWithoutFromTableInput[]
    createMany?: QBRelationshipCreateManyFromTableInputEnvelope
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
  }

  export type QBRelationshipCreateNestedManyWithoutToTableInput = {
    create?: XOR<QBRelationshipCreateWithoutToTableInput, QBRelationshipUncheckedCreateWithoutToTableInput> | QBRelationshipCreateWithoutToTableInput[] | QBRelationshipUncheckedCreateWithoutToTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutToTableInput | QBRelationshipCreateOrConnectWithoutToTableInput[]
    createMany?: QBRelationshipCreateManyToTableInputEnvelope
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
  }

  export type QBColumnUncheckedCreateNestedManyWithoutTableInput = {
    create?: XOR<QBColumnCreateWithoutTableInput, QBColumnUncheckedCreateWithoutTableInput> | QBColumnCreateWithoutTableInput[] | QBColumnUncheckedCreateWithoutTableInput[]
    connectOrCreate?: QBColumnCreateOrConnectWithoutTableInput | QBColumnCreateOrConnectWithoutTableInput[]
    createMany?: QBColumnCreateManyTableInputEnvelope
    connect?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
  }

  export type QBRelationshipUncheckedCreateNestedManyWithoutFromTableInput = {
    create?: XOR<QBRelationshipCreateWithoutFromTableInput, QBRelationshipUncheckedCreateWithoutFromTableInput> | QBRelationshipCreateWithoutFromTableInput[] | QBRelationshipUncheckedCreateWithoutFromTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutFromTableInput | QBRelationshipCreateOrConnectWithoutFromTableInput[]
    createMany?: QBRelationshipCreateManyFromTableInputEnvelope
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
  }

  export type QBRelationshipUncheckedCreateNestedManyWithoutToTableInput = {
    create?: XOR<QBRelationshipCreateWithoutToTableInput, QBRelationshipUncheckedCreateWithoutToTableInput> | QBRelationshipCreateWithoutToTableInput[] | QBRelationshipUncheckedCreateWithoutToTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutToTableInput | QBRelationshipCreateOrConnectWithoutToTableInput[]
    createMany?: QBRelationshipCreateManyToTableInputEnvelope
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
  }

  export type QBColumnUpdateManyWithoutTableNestedInput = {
    create?: XOR<QBColumnCreateWithoutTableInput, QBColumnUncheckedCreateWithoutTableInput> | QBColumnCreateWithoutTableInput[] | QBColumnUncheckedCreateWithoutTableInput[]
    connectOrCreate?: QBColumnCreateOrConnectWithoutTableInput | QBColumnCreateOrConnectWithoutTableInput[]
    upsert?: QBColumnUpsertWithWhereUniqueWithoutTableInput | QBColumnUpsertWithWhereUniqueWithoutTableInput[]
    createMany?: QBColumnCreateManyTableInputEnvelope
    set?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    disconnect?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    delete?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    connect?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    update?: QBColumnUpdateWithWhereUniqueWithoutTableInput | QBColumnUpdateWithWhereUniqueWithoutTableInput[]
    updateMany?: QBColumnUpdateManyWithWhereWithoutTableInput | QBColumnUpdateManyWithWhereWithoutTableInput[]
    deleteMany?: QBColumnScalarWhereInput | QBColumnScalarWhereInput[]
  }

  export type QBRelationshipUpdateManyWithoutFromTableNestedInput = {
    create?: XOR<QBRelationshipCreateWithoutFromTableInput, QBRelationshipUncheckedCreateWithoutFromTableInput> | QBRelationshipCreateWithoutFromTableInput[] | QBRelationshipUncheckedCreateWithoutFromTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutFromTableInput | QBRelationshipCreateOrConnectWithoutFromTableInput[]
    upsert?: QBRelationshipUpsertWithWhereUniqueWithoutFromTableInput | QBRelationshipUpsertWithWhereUniqueWithoutFromTableInput[]
    createMany?: QBRelationshipCreateManyFromTableInputEnvelope
    set?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    disconnect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    delete?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    update?: QBRelationshipUpdateWithWhereUniqueWithoutFromTableInput | QBRelationshipUpdateWithWhereUniqueWithoutFromTableInput[]
    updateMany?: QBRelationshipUpdateManyWithWhereWithoutFromTableInput | QBRelationshipUpdateManyWithWhereWithoutFromTableInput[]
    deleteMany?: QBRelationshipScalarWhereInput | QBRelationshipScalarWhereInput[]
  }

  export type QBRelationshipUpdateManyWithoutToTableNestedInput = {
    create?: XOR<QBRelationshipCreateWithoutToTableInput, QBRelationshipUncheckedCreateWithoutToTableInput> | QBRelationshipCreateWithoutToTableInput[] | QBRelationshipUncheckedCreateWithoutToTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutToTableInput | QBRelationshipCreateOrConnectWithoutToTableInput[]
    upsert?: QBRelationshipUpsertWithWhereUniqueWithoutToTableInput | QBRelationshipUpsertWithWhereUniqueWithoutToTableInput[]
    createMany?: QBRelationshipCreateManyToTableInputEnvelope
    set?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    disconnect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    delete?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    update?: QBRelationshipUpdateWithWhereUniqueWithoutToTableInput | QBRelationshipUpdateWithWhereUniqueWithoutToTableInput[]
    updateMany?: QBRelationshipUpdateManyWithWhereWithoutToTableInput | QBRelationshipUpdateManyWithWhereWithoutToTableInput[]
    deleteMany?: QBRelationshipScalarWhereInput | QBRelationshipScalarWhereInput[]
  }

  export type QBColumnUncheckedUpdateManyWithoutTableNestedInput = {
    create?: XOR<QBColumnCreateWithoutTableInput, QBColumnUncheckedCreateWithoutTableInput> | QBColumnCreateWithoutTableInput[] | QBColumnUncheckedCreateWithoutTableInput[]
    connectOrCreate?: QBColumnCreateOrConnectWithoutTableInput | QBColumnCreateOrConnectWithoutTableInput[]
    upsert?: QBColumnUpsertWithWhereUniqueWithoutTableInput | QBColumnUpsertWithWhereUniqueWithoutTableInput[]
    createMany?: QBColumnCreateManyTableInputEnvelope
    set?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    disconnect?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    delete?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    connect?: QBColumnWhereUniqueInput | QBColumnWhereUniqueInput[]
    update?: QBColumnUpdateWithWhereUniqueWithoutTableInput | QBColumnUpdateWithWhereUniqueWithoutTableInput[]
    updateMany?: QBColumnUpdateManyWithWhereWithoutTableInput | QBColumnUpdateManyWithWhereWithoutTableInput[]
    deleteMany?: QBColumnScalarWhereInput | QBColumnScalarWhereInput[]
  }

  export type QBRelationshipUncheckedUpdateManyWithoutFromTableNestedInput = {
    create?: XOR<QBRelationshipCreateWithoutFromTableInput, QBRelationshipUncheckedCreateWithoutFromTableInput> | QBRelationshipCreateWithoutFromTableInput[] | QBRelationshipUncheckedCreateWithoutFromTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutFromTableInput | QBRelationshipCreateOrConnectWithoutFromTableInput[]
    upsert?: QBRelationshipUpsertWithWhereUniqueWithoutFromTableInput | QBRelationshipUpsertWithWhereUniqueWithoutFromTableInput[]
    createMany?: QBRelationshipCreateManyFromTableInputEnvelope
    set?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    disconnect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    delete?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    update?: QBRelationshipUpdateWithWhereUniqueWithoutFromTableInput | QBRelationshipUpdateWithWhereUniqueWithoutFromTableInput[]
    updateMany?: QBRelationshipUpdateManyWithWhereWithoutFromTableInput | QBRelationshipUpdateManyWithWhereWithoutFromTableInput[]
    deleteMany?: QBRelationshipScalarWhereInput | QBRelationshipScalarWhereInput[]
  }

  export type QBRelationshipUncheckedUpdateManyWithoutToTableNestedInput = {
    create?: XOR<QBRelationshipCreateWithoutToTableInput, QBRelationshipUncheckedCreateWithoutToTableInput> | QBRelationshipCreateWithoutToTableInput[] | QBRelationshipUncheckedCreateWithoutToTableInput[]
    connectOrCreate?: QBRelationshipCreateOrConnectWithoutToTableInput | QBRelationshipCreateOrConnectWithoutToTableInput[]
    upsert?: QBRelationshipUpsertWithWhereUniqueWithoutToTableInput | QBRelationshipUpsertWithWhereUniqueWithoutToTableInput[]
    createMany?: QBRelationshipCreateManyToTableInputEnvelope
    set?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    disconnect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    delete?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    connect?: QBRelationshipWhereUniqueInput | QBRelationshipWhereUniqueInput[]
    update?: QBRelationshipUpdateWithWhereUniqueWithoutToTableInput | QBRelationshipUpdateWithWhereUniqueWithoutToTableInput[]
    updateMany?: QBRelationshipUpdateManyWithWhereWithoutToTableInput | QBRelationshipUpdateManyWithWhereWithoutToTableInput[]
    deleteMany?: QBRelationshipScalarWhereInput | QBRelationshipScalarWhereInput[]
  }

  export type QBTableCreateNestedOneWithoutColumnsInput = {
    create?: XOR<QBTableCreateWithoutColumnsInput, QBTableUncheckedCreateWithoutColumnsInput>
    connectOrCreate?: QBTableCreateOrConnectWithoutColumnsInput
    connect?: QBTableWhereUniqueInput
  }

  export type QBTableUpdateOneRequiredWithoutColumnsNestedInput = {
    create?: XOR<QBTableCreateWithoutColumnsInput, QBTableUncheckedCreateWithoutColumnsInput>
    connectOrCreate?: QBTableCreateOrConnectWithoutColumnsInput
    upsert?: QBTableUpsertWithoutColumnsInput
    connect?: QBTableWhereUniqueInput
    update?: XOR<XOR<QBTableUpdateToOneWithWhereWithoutColumnsInput, QBTableUpdateWithoutColumnsInput>, QBTableUncheckedUpdateWithoutColumnsInput>
  }

  export type QBTableCreateNestedOneWithoutRelationshipsInput = {
    create?: XOR<QBTableCreateWithoutRelationshipsInput, QBTableUncheckedCreateWithoutRelationshipsInput>
    connectOrCreate?: QBTableCreateOrConnectWithoutRelationshipsInput
    connect?: QBTableWhereUniqueInput
  }

  export type QBTableCreateNestedOneWithoutTargetRelationshipsInput = {
    create?: XOR<QBTableCreateWithoutTargetRelationshipsInput, QBTableUncheckedCreateWithoutTargetRelationshipsInput>
    connectOrCreate?: QBTableCreateOrConnectWithoutTargetRelationshipsInput
    connect?: QBTableWhereUniqueInput
  }

  export type EnumRelationshipTypeFieldUpdateOperationsInput = {
    set?: $Enums.RelationshipType
  }

  export type QBTableUpdateOneRequiredWithoutRelationshipsNestedInput = {
    create?: XOR<QBTableCreateWithoutRelationshipsInput, QBTableUncheckedCreateWithoutRelationshipsInput>
    connectOrCreate?: QBTableCreateOrConnectWithoutRelationshipsInput
    upsert?: QBTableUpsertWithoutRelationshipsInput
    connect?: QBTableWhereUniqueInput
    update?: XOR<XOR<QBTableUpdateToOneWithWhereWithoutRelationshipsInput, QBTableUpdateWithoutRelationshipsInput>, QBTableUncheckedUpdateWithoutRelationshipsInput>
  }

  export type QBTableUpdateOneRequiredWithoutTargetRelationshipsNestedInput = {
    create?: XOR<QBTableCreateWithoutTargetRelationshipsInput, QBTableUncheckedCreateWithoutTargetRelationshipsInput>
    connectOrCreate?: QBTableCreateOrConnectWithoutTargetRelationshipsInput
    upsert?: QBTableUpsertWithoutTargetRelationshipsInput
    connect?: QBTableWhereUniqueInput
    update?: XOR<XOR<QBTableUpdateToOneWithWhereWithoutTargetRelationshipsInput, QBTableUpdateWithoutTargetRelationshipsInput>, QBTableUncheckedUpdateWithoutTargetRelationshipsInput>
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedEnumPermissionActionFilter<$PrismaModel = never> = {
    equals?: $Enums.PermissionAction | EnumPermissionActionFieldRefInput<$PrismaModel>
    in?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    notIn?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    not?: NestedEnumPermissionActionFilter<$PrismaModel> | $Enums.PermissionAction
  }

  export type NestedEnumPermissionActionWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PermissionAction | EnumPermissionActionFieldRefInput<$PrismaModel>
    in?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    notIn?: $Enums.PermissionAction[] | ListEnumPermissionActionFieldRefInput<$PrismaModel>
    not?: NestedEnumPermissionActionWithAggregatesFilter<$PrismaModel> | $Enums.PermissionAction
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumPermissionActionFilter<$PrismaModel>
    _max?: NestedEnumPermissionActionFilter<$PrismaModel>
  }
  export type NestedJsonFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<NestedJsonFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedEnumExportFormatFilter<$PrismaModel = never> = {
    equals?: $Enums.ExportFormat | EnumExportFormatFieldRefInput<$PrismaModel>
    in?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    notIn?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    not?: NestedEnumExportFormatFilter<$PrismaModel> | $Enums.ExportFormat
  }

  export type NestedEnumExportFormatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.ExportFormat | EnumExportFormatFieldRefInput<$PrismaModel>
    in?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    notIn?: $Enums.ExportFormat[] | ListEnumExportFormatFieldRefInput<$PrismaModel>
    not?: NestedEnumExportFormatWithAggregatesFilter<$PrismaModel> | $Enums.ExportFormat
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumExportFormatFilter<$PrismaModel>
    _max?: NestedEnumExportFormatFilter<$PrismaModel>
  }

  export type NestedEnumRelationshipTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.RelationshipType | EnumRelationshipTypeFieldRefInput<$PrismaModel>
    in?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumRelationshipTypeFilter<$PrismaModel> | $Enums.RelationshipType
  }

  export type NestedEnumRelationshipTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.RelationshipType | EnumRelationshipTypeFieldRefInput<$PrismaModel>
    in?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.RelationshipType[] | ListEnumRelationshipTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumRelationshipTypeWithAggregatesFilter<$PrismaModel> | $Enums.RelationshipType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRelationshipTypeFilter<$PrismaModel>
    _max?: NestedEnumRelationshipTypeFilter<$PrismaModel>
  }

  export type RoleCreateWithoutUsersInput = {
    id?: string
    name: string
    description?: string | null
    createdAt?: Date | string
    permissions?: PermissionCreateNestedManyWithoutRoleInput
  }

  export type RoleUncheckedCreateWithoutUsersInput = {
    id?: string
    name: string
    description?: string | null
    createdAt?: Date | string
    permissions?: PermissionUncheckedCreateNestedManyWithoutRoleInput
  }

  export type RoleCreateOrConnectWithoutUsersInput = {
    where: RoleWhereUniqueInput
    create: XOR<RoleCreateWithoutUsersInput, RoleUncheckedCreateWithoutUsersInput>
  }

  export type RoleUpsertWithoutUsersInput = {
    update: XOR<RoleUpdateWithoutUsersInput, RoleUncheckedUpdateWithoutUsersInput>
    create: XOR<RoleCreateWithoutUsersInput, RoleUncheckedCreateWithoutUsersInput>
    where?: RoleWhereInput
  }

  export type RoleUpdateToOneWithWhereWithoutUsersInput = {
    where?: RoleWhereInput
    data: XOR<RoleUpdateWithoutUsersInput, RoleUncheckedUpdateWithoutUsersInput>
  }

  export type RoleUpdateWithoutUsersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    permissions?: PermissionUpdateManyWithoutRoleNestedInput
  }

  export type RoleUncheckedUpdateWithoutUsersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    permissions?: PermissionUncheckedUpdateManyWithoutRoleNestedInput
  }

  export type UserCreateWithoutRoleInput = {
    id?: string
    email: string
    password: string
    firstName: string
    lastName: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserUncheckedCreateWithoutRoleInput = {
    id?: string
    email: string
    password: string
    firstName: string
    lastName: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserCreateOrConnectWithoutRoleInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutRoleInput, UserUncheckedCreateWithoutRoleInput>
  }

  export type UserCreateManyRoleInputEnvelope = {
    data: UserCreateManyRoleInput | UserCreateManyRoleInput[]
    skipDuplicates?: boolean
  }

  export type PermissionCreateWithoutRoleInput = {
    id?: string
    tableName: string
    columnName?: string | null
    action: $Enums.PermissionAction
    createdAt?: Date | string
  }

  export type PermissionUncheckedCreateWithoutRoleInput = {
    id?: string
    tableName: string
    columnName?: string | null
    action: $Enums.PermissionAction
    createdAt?: Date | string
  }

  export type PermissionCreateOrConnectWithoutRoleInput = {
    where: PermissionWhereUniqueInput
    create: XOR<PermissionCreateWithoutRoleInput, PermissionUncheckedCreateWithoutRoleInput>
  }

  export type PermissionCreateManyRoleInputEnvelope = {
    data: PermissionCreateManyRoleInput | PermissionCreateManyRoleInput[]
    skipDuplicates?: boolean
  }

  export type UserUpsertWithWhereUniqueWithoutRoleInput = {
    where: UserWhereUniqueInput
    update: XOR<UserUpdateWithoutRoleInput, UserUncheckedUpdateWithoutRoleInput>
    create: XOR<UserCreateWithoutRoleInput, UserUncheckedCreateWithoutRoleInput>
  }

  export type UserUpdateWithWhereUniqueWithoutRoleInput = {
    where: UserWhereUniqueInput
    data: XOR<UserUpdateWithoutRoleInput, UserUncheckedUpdateWithoutRoleInput>
  }

  export type UserUpdateManyWithWhereWithoutRoleInput = {
    where: UserScalarWhereInput
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyWithoutRoleInput>
  }

  export type UserScalarWhereInput = {
    AND?: UserScalarWhereInput | UserScalarWhereInput[]
    OR?: UserScalarWhereInput[]
    NOT?: UserScalarWhereInput | UserScalarWhereInput[]
    id?: StringFilter<"User"> | string
    email?: StringFilter<"User"> | string
    password?: StringFilter<"User"> | string
    firstName?: StringFilter<"User"> | string
    lastName?: StringFilter<"User"> | string
    roleId?: StringFilter<"User"> | string
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
  }

  export type PermissionUpsertWithWhereUniqueWithoutRoleInput = {
    where: PermissionWhereUniqueInput
    update: XOR<PermissionUpdateWithoutRoleInput, PermissionUncheckedUpdateWithoutRoleInput>
    create: XOR<PermissionCreateWithoutRoleInput, PermissionUncheckedCreateWithoutRoleInput>
  }

  export type PermissionUpdateWithWhereUniqueWithoutRoleInput = {
    where: PermissionWhereUniqueInput
    data: XOR<PermissionUpdateWithoutRoleInput, PermissionUncheckedUpdateWithoutRoleInput>
  }

  export type PermissionUpdateManyWithWhereWithoutRoleInput = {
    where: PermissionScalarWhereInput
    data: XOR<PermissionUpdateManyMutationInput, PermissionUncheckedUpdateManyWithoutRoleInput>
  }

  export type PermissionScalarWhereInput = {
    AND?: PermissionScalarWhereInput | PermissionScalarWhereInput[]
    OR?: PermissionScalarWhereInput[]
    NOT?: PermissionScalarWhereInput | PermissionScalarWhereInput[]
    id?: StringFilter<"Permission"> | string
    roleId?: StringFilter<"Permission"> | string
    tableName?: StringFilter<"Permission"> | string
    columnName?: StringNullableFilter<"Permission"> | string | null
    action?: EnumPermissionActionFilter<"Permission"> | $Enums.PermissionAction
    createdAt?: DateTimeFilter<"Permission"> | Date | string
  }

  export type RoleCreateWithoutPermissionsInput = {
    id?: string
    name: string
    description?: string | null
    createdAt?: Date | string
    users?: UserCreateNestedManyWithoutRoleInput
  }

  export type RoleUncheckedCreateWithoutPermissionsInput = {
    id?: string
    name: string
    description?: string | null
    createdAt?: Date | string
    users?: UserUncheckedCreateNestedManyWithoutRoleInput
  }

  export type RoleCreateOrConnectWithoutPermissionsInput = {
    where: RoleWhereUniqueInput
    create: XOR<RoleCreateWithoutPermissionsInput, RoleUncheckedCreateWithoutPermissionsInput>
  }

  export type RoleUpsertWithoutPermissionsInput = {
    update: XOR<RoleUpdateWithoutPermissionsInput, RoleUncheckedUpdateWithoutPermissionsInput>
    create: XOR<RoleCreateWithoutPermissionsInput, RoleUncheckedCreateWithoutPermissionsInput>
    where?: RoleWhereInput
  }

  export type RoleUpdateToOneWithWhereWithoutPermissionsInput = {
    where?: RoleWhereInput
    data: XOR<RoleUpdateWithoutPermissionsInput, RoleUncheckedUpdateWithoutPermissionsInput>
  }

  export type RoleUpdateWithoutPermissionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    users?: UserUpdateManyWithoutRoleNestedInput
  }

  export type RoleUncheckedUpdateWithoutPermissionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    users?: UserUncheckedUpdateManyWithoutRoleNestedInput
  }

  export type QBColumnCreateWithoutTableInput = {
    id?: string
    name: string
    displayName: string
    dataType: string
    isNullable: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: string | null
    createdAt?: Date | string
  }

  export type QBColumnUncheckedCreateWithoutTableInput = {
    id?: string
    name: string
    displayName: string
    dataType: string
    isNullable: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: string | null
    createdAt?: Date | string
  }

  export type QBColumnCreateOrConnectWithoutTableInput = {
    where: QBColumnWhereUniqueInput
    create: XOR<QBColumnCreateWithoutTableInput, QBColumnUncheckedCreateWithoutTableInput>
  }

  export type QBColumnCreateManyTableInputEnvelope = {
    data: QBColumnCreateManyTableInput | QBColumnCreateManyTableInput[]
    skipDuplicates?: boolean
  }

  export type QBRelationshipCreateWithoutFromTableInput = {
    id?: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
    toTable: QBTableCreateNestedOneWithoutTargetRelationshipsInput
  }

  export type QBRelationshipUncheckedCreateWithoutFromTableInput = {
    id?: string
    toTableId: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
  }

  export type QBRelationshipCreateOrConnectWithoutFromTableInput = {
    where: QBRelationshipWhereUniqueInput
    create: XOR<QBRelationshipCreateWithoutFromTableInput, QBRelationshipUncheckedCreateWithoutFromTableInput>
  }

  export type QBRelationshipCreateManyFromTableInputEnvelope = {
    data: QBRelationshipCreateManyFromTableInput | QBRelationshipCreateManyFromTableInput[]
    skipDuplicates?: boolean
  }

  export type QBRelationshipCreateWithoutToTableInput = {
    id?: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
    fromTable: QBTableCreateNestedOneWithoutRelationshipsInput
  }

  export type QBRelationshipUncheckedCreateWithoutToTableInput = {
    id?: string
    fromTableId: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
  }

  export type QBRelationshipCreateOrConnectWithoutToTableInput = {
    where: QBRelationshipWhereUniqueInput
    create: XOR<QBRelationshipCreateWithoutToTableInput, QBRelationshipUncheckedCreateWithoutToTableInput>
  }

  export type QBRelationshipCreateManyToTableInputEnvelope = {
    data: QBRelationshipCreateManyToTableInput | QBRelationshipCreateManyToTableInput[]
    skipDuplicates?: boolean
  }

  export type QBColumnUpsertWithWhereUniqueWithoutTableInput = {
    where: QBColumnWhereUniqueInput
    update: XOR<QBColumnUpdateWithoutTableInput, QBColumnUncheckedUpdateWithoutTableInput>
    create: XOR<QBColumnCreateWithoutTableInput, QBColumnUncheckedCreateWithoutTableInput>
  }

  export type QBColumnUpdateWithWhereUniqueWithoutTableInput = {
    where: QBColumnWhereUniqueInput
    data: XOR<QBColumnUpdateWithoutTableInput, QBColumnUncheckedUpdateWithoutTableInput>
  }

  export type QBColumnUpdateManyWithWhereWithoutTableInput = {
    where: QBColumnScalarWhereInput
    data: XOR<QBColumnUpdateManyMutationInput, QBColumnUncheckedUpdateManyWithoutTableInput>
  }

  export type QBColumnScalarWhereInput = {
    AND?: QBColumnScalarWhereInput | QBColumnScalarWhereInput[]
    OR?: QBColumnScalarWhereInput[]
    NOT?: QBColumnScalarWhereInput | QBColumnScalarWhereInput[]
    id?: StringFilter<"QBColumn"> | string
    tableId?: StringFilter<"QBColumn"> | string
    name?: StringFilter<"QBColumn"> | string
    displayName?: StringFilter<"QBColumn"> | string
    dataType?: StringFilter<"QBColumn"> | string
    isNullable?: BoolFilter<"QBColumn"> | boolean
    isPrimaryKey?: BoolFilter<"QBColumn"> | boolean
    isForeignKey?: BoolFilter<"QBColumn"> | boolean
    description?: StringNullableFilter<"QBColumn"> | string | null
    createdAt?: DateTimeFilter<"QBColumn"> | Date | string
  }

  export type QBRelationshipUpsertWithWhereUniqueWithoutFromTableInput = {
    where: QBRelationshipWhereUniqueInput
    update: XOR<QBRelationshipUpdateWithoutFromTableInput, QBRelationshipUncheckedUpdateWithoutFromTableInput>
    create: XOR<QBRelationshipCreateWithoutFromTableInput, QBRelationshipUncheckedCreateWithoutFromTableInput>
  }

  export type QBRelationshipUpdateWithWhereUniqueWithoutFromTableInput = {
    where: QBRelationshipWhereUniqueInput
    data: XOR<QBRelationshipUpdateWithoutFromTableInput, QBRelationshipUncheckedUpdateWithoutFromTableInput>
  }

  export type QBRelationshipUpdateManyWithWhereWithoutFromTableInput = {
    where: QBRelationshipScalarWhereInput
    data: XOR<QBRelationshipUpdateManyMutationInput, QBRelationshipUncheckedUpdateManyWithoutFromTableInput>
  }

  export type QBRelationshipScalarWhereInput = {
    AND?: QBRelationshipScalarWhereInput | QBRelationshipScalarWhereInput[]
    OR?: QBRelationshipScalarWhereInput[]
    NOT?: QBRelationshipScalarWhereInput | QBRelationshipScalarWhereInput[]
    id?: StringFilter<"QBRelationship"> | string
    fromTableId?: StringFilter<"QBRelationship"> | string
    toTableId?: StringFilter<"QBRelationship"> | string
    fromColumn?: StringFilter<"QBRelationship"> | string
    toColumn?: StringFilter<"QBRelationship"> | string
    relationshipType?: EnumRelationshipTypeFilter<"QBRelationship"> | $Enums.RelationshipType
    createdAt?: DateTimeFilter<"QBRelationship"> | Date | string
  }

  export type QBRelationshipUpsertWithWhereUniqueWithoutToTableInput = {
    where: QBRelationshipWhereUniqueInput
    update: XOR<QBRelationshipUpdateWithoutToTableInput, QBRelationshipUncheckedUpdateWithoutToTableInput>
    create: XOR<QBRelationshipCreateWithoutToTableInput, QBRelationshipUncheckedCreateWithoutToTableInput>
  }

  export type QBRelationshipUpdateWithWhereUniqueWithoutToTableInput = {
    where: QBRelationshipWhereUniqueInput
    data: XOR<QBRelationshipUpdateWithoutToTableInput, QBRelationshipUncheckedUpdateWithoutToTableInput>
  }

  export type QBRelationshipUpdateManyWithWhereWithoutToTableInput = {
    where: QBRelationshipScalarWhereInput
    data: XOR<QBRelationshipUpdateManyMutationInput, QBRelationshipUncheckedUpdateManyWithoutToTableInput>
  }

  export type QBTableCreateWithoutColumnsInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    relationships?: QBRelationshipCreateNestedManyWithoutFromTableInput
    targetRelationships?: QBRelationshipCreateNestedManyWithoutToTableInput
  }

  export type QBTableUncheckedCreateWithoutColumnsInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    relationships?: QBRelationshipUncheckedCreateNestedManyWithoutFromTableInput
    targetRelationships?: QBRelationshipUncheckedCreateNestedManyWithoutToTableInput
  }

  export type QBTableCreateOrConnectWithoutColumnsInput = {
    where: QBTableWhereUniqueInput
    create: XOR<QBTableCreateWithoutColumnsInput, QBTableUncheckedCreateWithoutColumnsInput>
  }

  export type QBTableUpsertWithoutColumnsInput = {
    update: XOR<QBTableUpdateWithoutColumnsInput, QBTableUncheckedUpdateWithoutColumnsInput>
    create: XOR<QBTableCreateWithoutColumnsInput, QBTableUncheckedCreateWithoutColumnsInput>
    where?: QBTableWhereInput
  }

  export type QBTableUpdateToOneWithWhereWithoutColumnsInput = {
    where?: QBTableWhereInput
    data: XOR<QBTableUpdateWithoutColumnsInput, QBTableUncheckedUpdateWithoutColumnsInput>
  }

  export type QBTableUpdateWithoutColumnsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    relationships?: QBRelationshipUpdateManyWithoutFromTableNestedInput
    targetRelationships?: QBRelationshipUpdateManyWithoutToTableNestedInput
  }

  export type QBTableUncheckedUpdateWithoutColumnsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    relationships?: QBRelationshipUncheckedUpdateManyWithoutFromTableNestedInput
    targetRelationships?: QBRelationshipUncheckedUpdateManyWithoutToTableNestedInput
  }

  export type QBTableCreateWithoutRelationshipsInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    columns?: QBColumnCreateNestedManyWithoutTableInput
    targetRelationships?: QBRelationshipCreateNestedManyWithoutToTableInput
  }

  export type QBTableUncheckedCreateWithoutRelationshipsInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    columns?: QBColumnUncheckedCreateNestedManyWithoutTableInput
    targetRelationships?: QBRelationshipUncheckedCreateNestedManyWithoutToTableInput
  }

  export type QBTableCreateOrConnectWithoutRelationshipsInput = {
    where: QBTableWhereUniqueInput
    create: XOR<QBTableCreateWithoutRelationshipsInput, QBTableUncheckedCreateWithoutRelationshipsInput>
  }

  export type QBTableCreateWithoutTargetRelationshipsInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    columns?: QBColumnCreateNestedManyWithoutTableInput
    relationships?: QBRelationshipCreateNestedManyWithoutFromTableInput
  }

  export type QBTableUncheckedCreateWithoutTargetRelationshipsInput = {
    id?: string
    name: string
    displayName: string
    description?: string | null
    isActive?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    columns?: QBColumnUncheckedCreateNestedManyWithoutTableInput
    relationships?: QBRelationshipUncheckedCreateNestedManyWithoutFromTableInput
  }

  export type QBTableCreateOrConnectWithoutTargetRelationshipsInput = {
    where: QBTableWhereUniqueInput
    create: XOR<QBTableCreateWithoutTargetRelationshipsInput, QBTableUncheckedCreateWithoutTargetRelationshipsInput>
  }

  export type QBTableUpsertWithoutRelationshipsInput = {
    update: XOR<QBTableUpdateWithoutRelationshipsInput, QBTableUncheckedUpdateWithoutRelationshipsInput>
    create: XOR<QBTableCreateWithoutRelationshipsInput, QBTableUncheckedCreateWithoutRelationshipsInput>
    where?: QBTableWhereInput
  }

  export type QBTableUpdateToOneWithWhereWithoutRelationshipsInput = {
    where?: QBTableWhereInput
    data: XOR<QBTableUpdateWithoutRelationshipsInput, QBTableUncheckedUpdateWithoutRelationshipsInput>
  }

  export type QBTableUpdateWithoutRelationshipsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    columns?: QBColumnUpdateManyWithoutTableNestedInput
    targetRelationships?: QBRelationshipUpdateManyWithoutToTableNestedInput
  }

  export type QBTableUncheckedUpdateWithoutRelationshipsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    columns?: QBColumnUncheckedUpdateManyWithoutTableNestedInput
    targetRelationships?: QBRelationshipUncheckedUpdateManyWithoutToTableNestedInput
  }

  export type QBTableUpsertWithoutTargetRelationshipsInput = {
    update: XOR<QBTableUpdateWithoutTargetRelationshipsInput, QBTableUncheckedUpdateWithoutTargetRelationshipsInput>
    create: XOR<QBTableCreateWithoutTargetRelationshipsInput, QBTableUncheckedCreateWithoutTargetRelationshipsInput>
    where?: QBTableWhereInput
  }

  export type QBTableUpdateToOneWithWhereWithoutTargetRelationshipsInput = {
    where?: QBTableWhereInput
    data: XOR<QBTableUpdateWithoutTargetRelationshipsInput, QBTableUncheckedUpdateWithoutTargetRelationshipsInput>
  }

  export type QBTableUpdateWithoutTargetRelationshipsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    columns?: QBColumnUpdateManyWithoutTableNestedInput
    relationships?: QBRelationshipUpdateManyWithoutFromTableNestedInput
  }

  export type QBTableUncheckedUpdateWithoutTargetRelationshipsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    columns?: QBColumnUncheckedUpdateManyWithoutTableNestedInput
    relationships?: QBRelationshipUncheckedUpdateManyWithoutFromTableNestedInput
  }

  export type UserCreateManyRoleInput = {
    id?: string
    email: string
    password: string
    firstName: string
    lastName: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type PermissionCreateManyRoleInput = {
    id?: string
    tableName: string
    columnName?: string | null
    action: $Enums.PermissionAction
    createdAt?: Date | string
  }

  export type UserUpdateWithoutRoleInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    firstName?: StringFieldUpdateOperationsInput | string
    lastName?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserUncheckedUpdateWithoutRoleInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    firstName?: StringFieldUpdateOperationsInput | string
    lastName?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserUncheckedUpdateManyWithoutRoleInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    firstName?: StringFieldUpdateOperationsInput | string
    lastName?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PermissionUpdateWithoutRoleInput = {
    id?: StringFieldUpdateOperationsInput | string
    tableName?: StringFieldUpdateOperationsInput | string
    columnName?: NullableStringFieldUpdateOperationsInput | string | null
    action?: EnumPermissionActionFieldUpdateOperationsInput | $Enums.PermissionAction
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PermissionUncheckedUpdateWithoutRoleInput = {
    id?: StringFieldUpdateOperationsInput | string
    tableName?: StringFieldUpdateOperationsInput | string
    columnName?: NullableStringFieldUpdateOperationsInput | string | null
    action?: EnumPermissionActionFieldUpdateOperationsInput | $Enums.PermissionAction
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PermissionUncheckedUpdateManyWithoutRoleInput = {
    id?: StringFieldUpdateOperationsInput | string
    tableName?: StringFieldUpdateOperationsInput | string
    columnName?: NullableStringFieldUpdateOperationsInput | string | null
    action?: EnumPermissionActionFieldUpdateOperationsInput | $Enums.PermissionAction
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBColumnCreateManyTableInput = {
    id?: string
    name: string
    displayName: string
    dataType: string
    isNullable: boolean
    isPrimaryKey?: boolean
    isForeignKey?: boolean
    description?: string | null
    createdAt?: Date | string
  }

  export type QBRelationshipCreateManyFromTableInput = {
    id?: string
    toTableId: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
  }

  export type QBRelationshipCreateManyToTableInput = {
    id?: string
    fromTableId: string
    fromColumn: string
    toColumn: string
    relationshipType: $Enums.RelationshipType
    createdAt?: Date | string
  }

  export type QBColumnUpdateWithoutTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    dataType?: StringFieldUpdateOperationsInput | string
    isNullable?: BoolFieldUpdateOperationsInput | boolean
    isPrimaryKey?: BoolFieldUpdateOperationsInput | boolean
    isForeignKey?: BoolFieldUpdateOperationsInput | boolean
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBColumnUncheckedUpdateWithoutTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    dataType?: StringFieldUpdateOperationsInput | string
    isNullable?: BoolFieldUpdateOperationsInput | boolean
    isPrimaryKey?: BoolFieldUpdateOperationsInput | boolean
    isForeignKey?: BoolFieldUpdateOperationsInput | boolean
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBColumnUncheckedUpdateManyWithoutTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    displayName?: StringFieldUpdateOperationsInput | string
    dataType?: StringFieldUpdateOperationsInput | string
    isNullable?: BoolFieldUpdateOperationsInput | boolean
    isPrimaryKey?: BoolFieldUpdateOperationsInput | boolean
    isForeignKey?: BoolFieldUpdateOperationsInput | boolean
    description?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBRelationshipUpdateWithoutFromTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    toTable?: QBTableUpdateOneRequiredWithoutTargetRelationshipsNestedInput
  }

  export type QBRelationshipUncheckedUpdateWithoutFromTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    toTableId?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBRelationshipUncheckedUpdateManyWithoutFromTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    toTableId?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBRelationshipUpdateWithoutToTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    fromTable?: QBTableUpdateOneRequiredWithoutRelationshipsNestedInput
  }

  export type QBRelationshipUncheckedUpdateWithoutToTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromTableId?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type QBRelationshipUncheckedUpdateManyWithoutToTableInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromTableId?: StringFieldUpdateOperationsInput | string
    fromColumn?: StringFieldUpdateOperationsInput | string
    toColumn?: StringFieldUpdateOperationsInput | string
    relationshipType?: EnumRelationshipTypeFieldUpdateOperationsInput | $Enums.RelationshipType
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Aliases for legacy arg types
   */
    /**
     * @deprecated Use RoleCountOutputTypeDefaultArgs instead
     */
    export type RoleCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = RoleCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use QBTableCountOutputTypeDefaultArgs instead
     */
    export type QBTableCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = QBTableCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use UserDefaultArgs instead
     */
    export type UserArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = UserDefaultArgs<ExtArgs>
    /**
     * @deprecated Use RoleDefaultArgs instead
     */
    export type RoleArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = RoleDefaultArgs<ExtArgs>
    /**
     * @deprecated Use PermissionDefaultArgs instead
     */
    export type PermissionArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = PermissionDefaultArgs<ExtArgs>
    /**
     * @deprecated Use SavedQueryDefaultArgs instead
     */
    export type SavedQueryArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = SavedQueryDefaultArgs<ExtArgs>
    /**
     * @deprecated Use QueryLogDefaultArgs instead
     */
    export type QueryLogArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = QueryLogDefaultArgs<ExtArgs>
    /**
     * @deprecated Use ExportDefaultArgs instead
     */
    export type ExportArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = ExportDefaultArgs<ExtArgs>
    /**
     * @deprecated Use QBTableDefaultArgs instead
     */
    export type QBTableArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = QBTableDefaultArgs<ExtArgs>
    /**
     * @deprecated Use QBColumnDefaultArgs instead
     */
    export type QBColumnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = QBColumnDefaultArgs<ExtArgs>
    /**
     * @deprecated Use QBRelationshipDefaultArgs instead
     */
    export type QBRelationshipArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = QBRelationshipDefaultArgs<ExtArgs>

  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}