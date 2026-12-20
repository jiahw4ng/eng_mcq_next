export default function MoreComingSoonRow({ numColumns }: { numColumns: number }) {
   return (
      <tr>
         <td colSpan={numColumns}>
            <div className="text-center text-secondary fst-italic">More coming soon</div>
         </td>
      </tr>
   );
}
