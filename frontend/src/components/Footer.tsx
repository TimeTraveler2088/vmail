/**
 * 网站的页脚组件
 */
export function Footer() {
  return (
    <div className="public-footer text-white w-full mt-auto flex flex-col items-center justify-between px-5 pt-16 mb-10 md:px-10 mx-auto sm:flex-row">
      <a
        href="https://aiark.cc"
        target="_blank"
        rel="noopener noreferrer"
        className="text-xl font-black leading-none select-none logo hover:text-cyan-400 transition-colors"
      >
        aiark.cc
      </a>{" "}
      <p className="mt-4 text-sm text-gray-400 sm:ml-4 sm:pl-4 sm:border-l sm:border-gray-200 sm:mt-0 sm:mr-auto">
        © 2027
      </p>
    </div>
  );
}
