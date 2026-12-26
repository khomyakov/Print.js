// Bun's bundler copies the file and replaces the import with its address
declare module '*.pdf' {
  const path: string
  export default path
}
