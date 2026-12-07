export function Footer() {
  return (
    <div className="public-footer text-[#132b4c] w-full mt-auto flex flex-col items-center justify-between px-5 pt-10 mb-6 md:px-10 mx-auto sm:flex-row border-t border-[#132b4c]/10">
      <a
        href="https://aiark.cc"
        target="_blank"
        rel="noopener noreferrer"
        className="text-lg font-extrabold leading-none select-none logo text-[#132b4c] hover:text-[#0070dc] transition-colors"
      >
        aiark.cc
      </a>{" "}
      <p className="mt-3 text-sm text-[#7288a2] sm:ml-4 sm:pl-4 sm:border-l sm:border-[#132b4c]/15 sm:mt-0 sm:mr-auto">
        © 2027 AIArk
      </p>
    </div>
  );
}
