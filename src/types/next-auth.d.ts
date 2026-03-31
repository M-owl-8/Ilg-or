import type { Role, DeveloperLevel } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email?: string;
      image?: string;
      role: Role;
      level?: DeveloperLevel;
      regionId?: string;
    };
  }

  interface User {
    role: Role;
    level?: DeveloperLevel;
    regionId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    level?: DeveloperLevel;
    regionId?: string;
  }
}
