import markWhite from "../../assets/impleo-mark-white.svg";

/** Белый знак impleo (без названия) для центра сферы */
export default function ImpleoMark({ className = "" }) {
  return <img src={markWhite} alt="" className={className} width={48} height={52} decoding="async" />;
}