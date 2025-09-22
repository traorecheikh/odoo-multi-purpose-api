declare module 'gettext-parser' {
  const po: {
    parse: (input: string | Buffer) => any;
    compile: (poData: any) => Buffer;
  };
  export { po };
  const _default: { po: typeof po };
  export default _default;
}

