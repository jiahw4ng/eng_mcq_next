import { createContext, useContext } from "react";

// creates a context whose hook throws an error when used outside of its provider
export function createRequiredContext<T>(name: string) {
   const Context = createContext<T | null>(null);

   function useRequiredContext(): T {
      const value = useContext(Context);
      if (value === null) throw new Error(`use${name}Context must be used within a ${name}Provider`);

      return value;
   }

   return [Context.Provider, useRequiredContext] as const;
}
